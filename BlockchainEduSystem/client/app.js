'use strict';

const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

async function main() {
    try {
        // Load connection profile
        const ccpPath = path.resolve(__dirname, '..', 'network', 'connection-org1.json');
        const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

        // Create wallet
        const walletPath = path.join(process.cwd(), 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);

        // Check if user exists
        const identity = await wallet.get('appUser');
        if (!identity) {
            console.log('Run the registerUser.js application before retrying');
            return;
        }

        // Create gateway
        const gateway = new Gateway();
        await gateway.connect(ccp, { wallet, identity: 'appUser', discovery: { enabled: true, asLocalhost: true } });

        // Get network and contract
        const network = await gateway.getNetwork('mychannel');
        const contract = network.getContract('educontract');

        // Example actions (uncomment to test)
        // await contract.submitTransaction('addClassDescription', 'class1', 'Intro to Blockchain');
        // console.log(await contract.evaluateTransaction('queryClassDescription', 'class1'));

        // await contract.submitTransaction('addLecture', 'lec1', 'Lecture 1', 'hash123', '["student1","student2"]');
        // console.log(await contract.evaluateTransaction('queryLecture', 'lec1'));

        // await contract.submitTransaction('addExam', 'exam1', 'Midterm', 'hash456', 'hash789', '2023-10-01', '["student1","student2"]');
        // console.log(await contract.evaluateTransaction('queryExam', 'exam1'));

        // await contract.submitTransaction('publishGrade', 'grade1', 'student1', 'A');
        // console.log(await contract.evaluateTransaction('queryGrade', 'grade1'));

        console.log('Demo completed. Uncomment actions in app.js to test.');

        // Disconnect
        await gateway.disconnect();
    } catch (error) {
        console.error(`Failed to submit transaction: ${error}`);
        process.exit(1);
    }
}

main();