# Semestrální práce PIA

## Docker launch
- Run these commands from root (this) directory:
```Shell
docker-compose build
docker-compose up -d
```

## SQL data import
- Once the Docker container is created, the `insurance_db` will be created and populated with example data.
  - This is done by `backend/import/seed.sql`.
- Alternatively, you can manually import this dataset from `backend/import/data`.
- The password for all users is `123`.
```
john@doe.com
jane@doe.com
bob@smith.com
alice@smith.com
investigator@doe.com
investigator@smith.com
```

## Database
![damageState.png|250](doc%2Fdatabase.png)

## State diagrams
- Users can do different set of tasks for both Damage and Document. 
- This is based on their privilege state of the entity.

### Damage state
![damageState.png|250](doc%2FdamageState.png)

### Document state
![documentState.png|250](doc%2FdocumentState.png)

## Login with Google
- Users can log in using Google SSO.
- Access the `/google/auth endpoint` to be redirected to the Google login screen.
- After successful authentication, Google will redirect to `/google/callback`.
- The server then passes the authorization code for an access token, granting the user access to the API.
  ![documentState.png|250](doc%2Flogin.png)

## User communication
- Pusher, a third-party service, is used for user communication.
- Clients can send messages directly to Pusher via the `/pusher/channel/{channel}` endpoint.
- To view the messages, clients must first obtain an authentication token for the private channel via the `/pusher/auth` endpoint.
- For more information on how to authenticate users, refer to the image or the [Pusher documentation](https://pusher.com/docs/channels/server_api/authorizing-users/).
  ![img.png|250](doc%2FchatAuth.png)

#### Overview
- Communication is one-to-many (1:N), meaning one insured/impaired user communicates with multiple investigators simultaneously.
- The insured/impaired user posts messages to two channels: `private-USER_UUID` and `private-investigator-chat`.
- The insured/impaired user subscribes to the `private-USER_UUID` channel, where they can only see messages exchanged with the investigator.
- Investigators subscribe to the `private-investigator-chat` channel and can view all messages, with a redirect button next to each message.

#### Example
- In the "Watching Room", the investigator can see all messages sent.
- Other users only see their own individual chat.
![documentState.png|250](doc%2FchatExample1.png)

- After an investigator clicks on one of the chat buttons, they are redirected to the user's chat.
- From this point onward, both the investigator and the insured/impaired user are subscribed to the same chat, and other users cannot see their communication.
  ![documentState.png|250](doc%2FchatExample2.png)

#### Limitations
- Communication occurs in real-time, with no message history loaded.
- Investigators must be in the "Watching Room" before the user sends a message in order to see them.

## Testing
- Inside the `insurance_api` Docker component, run the following commands:
```Shell
npm run test          # test:cov with coverage
npm run test:e2e
```

### Unit tests
- Highlight of the unit tests:
```Shell
----------------------|---------|----------|---------|---------|-------------------
File                  | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
----------------------|---------|----------|---------|---------|-------------------
  damage.service.ts   |     100 |      100 |     100 |     100 |        
  document.service.ts |     100 |      100 |     100 |     100 |          
  user.service.ts     |     100 |      100 |     100 |     100 |          
----------------------|---------|----------|---------|---------|-------------------

Test Suites: 15 passed, 15 total
Tests:       78 passed, 78 total
```

### Integration tests
- Integration tests should be run using the prepared dataset.
  - At least `John Doe`, `Jane Doe`, `Investigator Doe` and `Bob Smith` must be present.
  - Rebuilding database in the Docker container will load the dataset (I couldn't find better solution).
- Some of the tests are written to demonstrate the lifecycle of an entity, including sub-results as a successful test.
- Highlight of the integration tests:
```Shell
Test Suites: 7 passed, 7 total
Tests:       68 passed, 68 total
```

### Manual tests (Postman)
- The `backend/import/postman` contains exported Postman requests that were used during development.
- The content of the files is same, the only difference is the Postman format (v2 vs. v2.1).
- All requests *should* work with the original dataset out of the box.
  - `INSURED` = John Doe
  - `IMPAIRED` = Jane Doe
  - `INVESTIGATOR` = Investigator Doe
- The expected flow is to try the requests in the following order:
  - `AUTH` -> `USERS` -> `DAMAGES` -> `DOCUMENTS` -> `DAMAGES`
  - Note that for damage to be `APPROVED/REJECTED`, all its documents must also be `APPROVED/REJECTED`.
- Each request also includes a small script to verify the expected result.