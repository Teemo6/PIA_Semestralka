create table user
(
    id             binary(16)        not null
        primary key,
    firstName      varchar(64)       not null,
    lastName       varchar(64)       not null,
    email          varchar(64)       not null,
    password       varchar(64)       not null,
    isInvestigator tinyint default 0 not null,
    constraint IDX_e12875dfb3b1d92d7d7c5377e2
        unique (email)
);

create table damage
(
    id          binary(16)                                             not null
        primary key,
    timestamp   timestamp                                              not null,
    location    point                                                  not null,
    description text                                                   not null,
    state       enum ('STARTED', 'PROCESSING', 'APPROVED', 'REJECTED') not null,
    insuredId   binary(16)                                             null,
    impairedId  binary(16)                                             null,
    constraint FK_3cc6f46b86fa17a5f6fefc6e258
        foreign key (insuredId) references user (id)
            on delete cascade,
    constraint FK_671f2db05f9e564cd41500312e6
        foreign key (impairedId) references user (id)
            on delete cascade
);

create table document
(
    id                binary(16)                                                        not null
        primary key,
    timestamp         datetime(6) default CURRENT_TIMESTAMP(6)                          not null on update CURRENT_TIMESTAMP(6),
    description       text                                                              not null,
    data              longblob                                                          not null,
    state             enum ('REQUESTED', 'UPLOADED', 'APPROVED', 'REJECTED', 'REVOKED') not null,
    belongsToImpaired tinyint                                                           not null,
    damageId          binary(16)                                                        null,
    constraint FK_9741a171d0dad2514ba85b18db1
        foreign key (damageId) references damage (id)
);

INSERT INTO insurance_db.user (id, firstName, lastName, email, password, isInvestigator) VALUES (0x50811D2F618A45A289418689872F47C1, 'Bob', 'Smith', 'bob@smith.com', '$2b$10$xPvk/1U8bvNo1PF83GoNXuv16no4fjBX8p50HPXsXt3V2hNLmlNPa', 0);
INSERT INTO insurance_db.user (id, firstName, lastName, email, password, isInvestigator) VALUES (0x69B50E71675045BA8173F3CFE29799AA, 'Investigator', 'Doe', 'investigator@doe.com', '$2b$10$0uwokTxYuHa/pHYbEmKPKezqYZMkk17APJH.5r3fYfTwzY9dsTAni', 1);
INSERT INTO insurance_db.user (id, firstName, lastName, email, password, isInvestigator) VALUES (0x7890140517014ECD8301DF5488C18AF4, 'Jane', 'Doe', 'jane@doe.com', '$2b$10$xpqsu4aJqRwmgfKDVQoLzO/pbftTEBRtgLb4SZrE9CoTdDNoo2Cv6', 0);
INSERT INTO insurance_db.user (id, firstName, lastName, email, password, isInvestigator) VALUES (0xBF5C39CF04604AC9B5DAE65226450173, 'Investigator', 'Smith', 'investigator@smith.com', '$2b$10$LteyNPFEpoW.aJsRXu6z.O14LvHVYmH6VGk6WRqJpfWUkbNpwQC2W', 1);
INSERT INTO insurance_db.user (id, firstName, lastName, email, password, isInvestigator) VALUES (0xD017EFD83FA3466B96059A2418AA2FFB, 'Alice', 'Smith', 'alice@smith.com', '$2b$10$twMDgtgl4/9NXJRyQ54e6uONTkyn6EPg9L7mbP3kSHG6whIZBie02', 0);
INSERT INTO insurance_db.user (id, firstName, lastName, email, password, isInvestigator) VALUES (0xD231A4C560AB4105A5C962F2C3FC1BF4, 'John', 'Doe', 'john@doe.com', '$2b$10$aUEAJPkDkboSnLxrYagH4OF047.P9Gi3UXk8kLRnqI48Pxvr3jrYK', 0);

INSERT INTO insurance_db.damage (id, timestamp, location, description, state, insuredId, impairedId) VALUES (0x40B5AF4599434C64A9E4B15B45FD339B, '2024-09-03 12:45:00', 0x000000000101000000E561A1D634EF40C0B1E1E995B2E66240, 'Car accident at intersection.', 'APPROVED', 0x50811D2F618A45A289418689872F47C1, 0xD017EFD83FA3466B96059A2418AA2FFB);
INSERT INTO insurance_db.damage (id, timestamp, location, description, state, insuredId, impairedId) VALUES (0x4F7D77E25ACE4031AB2E37C87ED2C259, '2024-10-10 12:00:00', 0x000000000101000000D0D556EC2FE3424050FC1873D79A5EC0, 'The car was damaged in a collision with another vehicle.', 'PROCESSING', 0xD231A4C560AB4105A5C962F2C3FC1BF4, 0x7890140517014ECD8301DF5488C18AF4);
INSERT INTO insurance_db.damage (id, timestamp, location, description, state, insuredId, impairedId) VALUES (0x84EE298D4BF3483B841C869C92D56082, '2024-10-12 12:45:00', 0x0000000001010000003E7958A835954940BA490C022BE72440, 'Another car accident at intersection.', 'STARTED', 0xD231A4C560AB4105A5C962F2C3FC1BF4, 0x7890140517014ECD8301DF5488C18AF4);
INSERT INTO insurance_db.damage (id, timestamp, location, description, state, insuredId, impairedId) VALUES (0xDA066343D5E740CBB5973B58A9DE65E9, '2024-01-01 12:00:00', 0x0000000001010000005E4BC8073D5B4440AAF1D24D628052C0, 'Broken window.', 'PROCESSING', 0xD231A4C560AB4105A5C962F2C3FC1BF4, 0x50811D2F618A45A289418689872F47C1);
INSERT INTO insurance_db.damage (id, timestamp, location, description, state, insuredId, impairedId) VALUES (0xF9A0E97E05794DDC9321F4F337FCBFDD, '2024-10-12 12:45:00', 0x0000000001010000003E7958A835954940BA490C022BE72440, 'Another car accident at intersection.', 'REJECTED', 0x50811D2F618A45A289418689872F47C1, 0x7890140517014ECD8301DF5488C18AF4);

INSERT INTO insurance_db.document (id, timestamp, description, data, state, belongsToImpaired, damageId) VALUES (0x3FFF5937FE304EF1B88F752709C3BF02, '2025-01-27 16:33:00.412298', 'Some uploaded document', UNHEX('48656C6C6F2C2057686174206973207468697320646F63756D656E742E'), 'APPROVED', 1, 0x4F7D77E25ACE4031AB2E37C87ED2C259);
INSERT INTO insurance_db.document (id, timestamp, description, data, state, belongsToImpaired, damageId) VALUES (0x58483AC8A0FF497B8343A1FA9D15F483, '2025-01-27 16:32:53.891113', 'Some uploaded document', UNHEX('5468697320697320616E6F746865722073616D706C6520646F63756D656E742E'), 'REJECTED', 0, 0x4F7D77E25ACE4031AB2E37C87ED2C259);
INSERT INTO insurance_db.document (id, timestamp, description, data, state, belongsToImpaired, damageId) VALUES (0x821A305E14644A81858EE8BF1D686671, '2025-01-27 16:33:01.451372', 'Some uploaded document', UNHEX('48656C6C6F2C2057686174206973207468697320646F63756D656E742E'), 'APPROVED', 1, 0x4F7D77E25ACE4031AB2E37C87ED2C259);
INSERT INTO insurance_db.document (id, timestamp, description, data, state, belongsToImpaired, damageId) VALUES (0xEA97F937F33040FDA66AFA1008BE96A8, '2025-01-28 17:32:52.956065', 'Please upload relevant document', UNHEX('48656C6C6F2C2057686174206973207468697320646F63756D656E742E'), 'UPLOADED', 0, 0xDA066343D5E740CBB5973B58A9DE65E9);
