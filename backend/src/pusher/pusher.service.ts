import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PusherPostDto } from '@pusher/dto/pusher.post.dto';
import { User } from '@user/user.entity';
import { UserService } from '@user/user.service';
import { UtilUUID } from '@util/util.uuid';
import { PusherPostServerDto } from '@pusher/dto/pusher.post.server.dto';
import { Request, Response } from 'express';
import * as Pusher from 'pusher';

@Injectable()
export class PusherService {
  private readonly logger: Logger = new Logger(PusherService.name);

  constructor(
    private readonly pusher: Pusher,
    private readonly userService: UserService,
  ) {}

  /**
   * Send message to Pusher
   * @param authId authenticated user string UUID
   * @param channel channel that should the message be sent to
   * @param pusherMessageDto DTO containing the message
   */
  async sendMessage(authId: string, channel: string, pusherMessageDto: PusherPostDto): Promise<void> {
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Validate channel UUID
    const channelBinaryId: Buffer | null = UtilUUID.binarify(channel);
    if (!channelBinaryId) {
      this.logger.error('Channel not found');
      throw new ForbiddenException('Channel not found');
    }

    // Insured/impaired can access only their own chat with investigator
    if (!current.isInvestigator && !UtilUUID.equal(current.id, channelBinaryId)) {
      this.logger.error('Cannot access this channel');
      this.logger.debug(`channel = ${channel}`);
      this.logger.debug(`user id = ${UtilUUID.stringify(current.id)}`);
      throw new ForbiddenException('Cannot access this channel');
    }

    // First name, last name, investigator/user + some unique element
    let username: string;
    if (current.isInvestigator) {
      username = current.firstName + ' ' + current.lastName + ' I/' + authId.slice(0, 4);
    } else {
      username = current.firstName + ' ' + current.lastName + ' U/' + authId.slice(0, 4);
    }

    // Create Pusher message
    const pusherPostServerDto: PusherPostServerDto = new PusherPostServerDto(authId, username, pusherMessageDto.message);

    // Push message, users will also post to investigator-chat
    await this.pusher.trigger(`private-${channel}`, 'message', pusherPostServerDto);
    if (!current.isInvestigator) {
      await this.pusher.trigger('private-investigator-chat', 'message', pusherPostServerDto);
    }
  }

  /**
   * Authenticates client to the Pusher private-channel
   * @param authId authenticated user string UUID
   * @param req express Request containing Pusher defined body
   * @param res express Response with Pusher auth token
   */
  async auth(authId: string, req: Request, res: Response): Promise<void> {
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Check Pusher body content
    if (!req.body || !req.body.socket_id || !req.body.channel_name) {
      this.logger.error('Request is missing body');
      throw new BadRequestException('Request is missing body');
    }

    // Channel needs ot have prefix
    if (!req.body.channel_name.startsWith('private-')) {
      this.logger.error("Channel must start with prefix 'private-'");
      throw new BadRequestException("Channel must start with prefix 'private-'");
    }

    // Check user access
    const channelId: string = req.body.channel_name.split('private-')[1];
    if (!current.isInvestigator && (channelId != authId || channelId == 'investigator-chat')) {
      this.logger.error('Cannot access this channel');
      throw new UnauthorizedException('Cannot access this channel');
    }

    // Authenticate user on Pusher
    try {
      const authResponse: Pusher.ChannelAuthResponse = this.pusher.authorizeChannel(req.body.socket_id, req.body.channel_name);
      res.send(authResponse);
    } catch (error) {
      this.logger.error('Pusher authentication failed: ' + error.message);
      throw new UnauthorizedException('Pusher authentication failed');
    }
  }
}
