'use strict';

const { Contract } = require('fabric-contract-api');

class EduContract extends Contract {

    async initLedger(ctx) {
        console.info('Initializing ledger...');
        // No initial data needed
    }

    // Add class description (public to all)
    async addClassDescription(ctx, classId, description) {
        if (!this._isTeacher(ctx)) throw new Error('Only teachers can add class descriptions');
        const classDesc = {
            id: classId,
            description: description,
            type: 'classDescription',
            timestamp: ctx.stub.getTxTimestamp().seconds.low
        };
        await ctx.stub.putState(classId, Buffer.from(JSON.stringify(classDesc)));
        return 'Class description added';
    }

    // Add lecture (visible to enrolled students)
    async addLecture(ctx, lectureId, title, contentHash, enrolledStudents) {
        if (!this._isTeacher(ctx)) throw new Error('Unauthorized');
        const lecture = {
            id: lectureId,
            title: title,
            contentHash: contentHash,
            accessList: JSON.parse(enrolledStudents), // Array of student IDs
            type: 'lecture',
            timestamp: ctx.stub.getTxTimestamp().seconds.low
        };
        await ctx.stub.putState(lectureId, Buffer.from(JSON.stringify(lecture)));
        return 'Lecture added';
    }

    // Add exam (corrections available 24h after date)
    async addExam(ctx, examId, title, contentHash, correctionHash, examDate, enrolledStudents) {
        if (!this._isTeacher(ctx)) throw new Error('Unauthorized');
        const releaseTime = new Date(examDate).getTime() / 1000 + 86400; // 24h in seconds
        const exam = {
            id: examId,
            title: title,
            contentHash: contentHash,
            correctionHash: correctionHash,
            examDate: examDate,
            releaseTime: releaseTime,
            accessList: JSON.parse(enrolledStudents),
            type: 'exam',
            timestamp: ctx.stub.getTxTimestamp().seconds.low
        };
        await ctx.stub.putState(examId, Buffer.from(JSON.stringify(exam)));
        return 'Exam added';
    }

    // Publish grade (private to student)
    async publishGrade(ctx, gradeId, studentId, grade) {
        if (!this._isTeacher(ctx)) throw new Error('Unauthorized');
        const encryptedGrade = this._encrypt(grade, studentId); // Simple encryption (use real crypto in prod)
        const gradeObj = {
            id: gradeId,
            studentId: studentId,
            grade: encryptedGrade,
            type: 'grade',
            timestamp: ctx.stub.getTxTimestamp().seconds.low
        };
        await ctx.stub.putState(gradeId, Buffer.from(JSON.stringify(gradeObj)));
        return 'Grade published';
    }

    // Query class description (public)
    async queryClassDescription(ctx, classId) {
        const data = await ctx.stub.getState(classId);
        if (!data || data.length === 0) throw new Error('Class description not found');
        return data.toString();
    }

    // Query lecture (check enrollment)
    async queryLecture(ctx, lectureId) {
        const data = await ctx.stub.getState(lectureId);
        if (!data || data.length === 0) throw new Error('Lecture not found');
        const lecture = JSON.parse(data.toString());
        if (!lecture.accessList.includes(ctx.clientIdentity.getID())) throw new Error('Access denied');
        return data.toString();
    }

    // Query exam (check time and enrollment)
    async queryExam(ctx, examId) {
        const data = await ctx.stub.getState(examId);
        if (!data || data.length === 0) throw new Error('Exam not found');
        const exam = JSON.parse(data.toString());
        const now = ctx.stub.getTxTimestamp().seconds.low;
        if (now < exam.releaseTime) throw new Error('Not yet available');
        if (!exam.accessList.includes(ctx.clientIdentity.getID())) throw new Error('Access denied');
        return data.toString();
    }

    // Query grade (only own grade)
    async queryGrade(ctx, gradeId) {
        const data = await ctx.stub.getState(gradeId);
        if (!data || data.length === 0) throw new Error('Grade not found');
        const gradeObj = JSON.parse(data.toString());
        if (gradeObj.studentId !== ctx.clientIdentity.getID()) throw new Error('Access denied');
        gradeObj.grade = this._decrypt(gradeObj.grade, gradeObj.studentId); // Decrypt
        return JSON.stringify(gradeObj);
    }

    // Helper: Check if teacher (assume MSP role)
    _isTeacher(ctx) {
        return ctx.clientIdentity.getMSPID() === 'Org1MSP'; // Customize based on setup
    }

    // Simple encrypt/decrypt (use proper crypto like AES in prod)
    _encrypt(text, key) {
        return Buffer.from(text).toString('base64'); // Placeholder
    }
    _decrypt(encrypted, key) {
        return Buffer.from(encrypted, 'base64').toString(); // Placeholder
    }
}

module.exports = EduContract;