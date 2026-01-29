'use strict';

const { Wallets } = require('fabric-network');
const FabricCAServices = require('fabric-ca-client');
const path = require('path');
const { buildCAClient, registerAndEnrollUser } = require('./CAUtil.js'); // Assume this file exists or create

async function main() {
    try {
        // Build CA client
        const ccpPath = path.resolve(__dirname, '..', 'network', 'connection-org1.json');
        const caClient = buildCAClient(FabricCAServices, ccpPath, 'ca.org1.example.com');

        // Setup wallet
        const walletPath = path.join(process.cwd(), 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);

        // Register and enroll user
        await registerAndEnrollUser(caClient, wallet, 'Org1MSP', 'appUser', 'org1.department1');

        console.log('Successfully registered and enrolled appUser');
    } catch (error) {
        console.error(`Failed to register user: ${error}`);
        process.exit(1);
    }
}

main();