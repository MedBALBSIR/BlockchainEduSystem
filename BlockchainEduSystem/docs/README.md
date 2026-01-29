# BlockchainEduSystem

## Setup Instructions
1. Install prerequisites: Docker, Node.js, Git.
2. Clone fabric-samples: `git clone https://github.com/hyperledger/fabric-samples.git`.
3. Start network: `cd network && docker-compose up -d`.
4. Install dependencies: `npm install`.
5. Register user: `node client/registerUser.js`.
6. Run app: `npm start`.
7. Deploy chaincode: Use Fabric CLI (e.g., `peer lifecycle chaincode install`).

## Demo
- Add data via app.js.
- Query to test access controls.

## Technical Report
[Outline as in previous response]