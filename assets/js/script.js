/**
 * Hostel Management System - Core Logic
 * Simulates a backend using localStorage
 */

const HMS = {
    // --- Database Initialization ---
    init: () => {
        if (!localStorage.getItem('hms_users')) {
            // ALWAYS Reset Users for Demo to ensure new credentials work
            const initialUsers = [
                { id: 1, mobile: '9999999999', role: 'admin', name: 'System Admin' },
                { id: 2, mobile: '123456789', role: 'warden', name: 'Patil', village: 'Satara', photo: 'https://via.placeholder.com/150', exp: '10 Yrs' },
                { id: 3, mobile: '8888888882', role: 'warden', name: 'Warden 2 (Deshmukh)', village: 'Pune', photo: 'https://via.placeholder.com/150', exp: '5 Yrs' },
                { id: 4, mobile: '8888888883', role: 'warden', name: 'Warden 3 (Jadhav)', village: 'Kolhapur', photo: 'https://via.placeholder.com/150', exp: '8 Yrs' },
                { id: 5, mobile: '8888888884', role: 'warden', name: 'Warden 4 (Shinde)', village: 'Sangli', photo: 'https://via.placeholder.com/150', exp: '3 Yrs' },
                { id: 6, enrollmentNo: 'EN123456', password: '123', role: 'student', name: 'Rahul Patil', room: '101', mobile: '9876543210' },
            ];
            localStorage.setItem('hms_users', JSON.stringify(initialUsers));
        }

        if (!localStorage.getItem('hms_rooms')) {
            const initialRooms = [
                { roomNo: '101', capacity: 3, occupied: 1, status: 'Available' },
                { roomNo: '102', capacity: 3, occupied: 0, status: 'Available' },
                { roomNo: '103', capacity: 2, occupied: 2, status: 'Full' },
            ];
            localStorage.setItem('hms_rooms', JSON.stringify(initialRooms));
        }

        if (!localStorage.getItem('hms_students')) {
            const initialStudents = [
                {
                    id: 101, enrollmentNo: 'EN123456', name: 'Rahul Patil', room: '101', mobile: '9876543210', parentMobile: '9998887776',
                    village: 'Satara', address: 'Plot 42, Shivaji Nagar, Satara', feePaid: 25000, feePending: 5000, guardian: 'Suresh Patil', attendance: 85, photo: 'https://via.placeholder.com/150'
                },
                {
                    id: 102, enrollmentNo: 'EN001', name: 'Amit Sharma', room: '102', mobile: '9000000001', parentMobile: '9111111111',
                    village: 'Pune', address: '12B, Kothrud, Pune', feePaid: 30000, feePending: 0, guardian: 'Rajesh Sharma', attendance: 90, photo: 'https://via.placeholder.com/150'
                },
                {
                    id: 103, enrollmentNo: 'EN002', name: 'Sanket More', room: '102', mobile: '9000000002', parentMobile: '9222222222',
                    village: 'Kolhapur', address: 'Main Road, Kolhapur', feePaid: 15000, feePending: 15000, guardian: 'Sunil More', attendance: 75, photo: 'https://via.placeholder.com/150'
                },
                {
                    id: 104, enrollmentNo: 'EN003', name: 'Pranav Joshi', room: '103', mobile: '9000000003', parentMobile: '9333333333',
                    village: 'Nashik', address: 'Gangapur Road, Nashik', feePaid: 30000, feePending: 0, guardian: 'Anil Joshi', attendance: 95, photo: 'https://via.placeholder.com/150'
                },
                {
                    id: 105, enrollmentNo: 'EN004', name: 'Vikram Singh', room: '103', mobile: '9000000004', parentMobile: '9444444444',
                    village: 'Aurangabad', address: 'Cidco, Aurangabad', feePaid: 20000, feePending: 10000, guardian: 'Vijay Singh', attendance: 80, photo: 'https://via.placeholder.com/150'
                },
                {
                    id: 106, enrollmentNo: 'EN005', name: 'Rohan Deshmukh', room: '104', mobile: '9000000005', parentMobile: '9555555555',
                    village: 'Solapur', address: 'Hotgi Road, Solapur', feePaid: 5000, feePending: 25000, guardian: 'Prakash Deshmukh', attendance: 60, photo: 'https://via.placeholder.com/150'
                }
            ];
            localStorage.setItem('hms_students', JSON.stringify(initialStudents));
        }

        if (!localStorage.getItem('hms_complaints')) {
            localStorage.setItem('hms_complaints', JSON.stringify([]));
        }

        if (!localStorage.getItem('hms_registrations')) {
            localStorage.setItem('hms_registrations', JSON.stringify([]));
        }
    },

    // --- Hybrid Authentication ---

    // Student Login (Enrollment + Password)
    loginStudent: (enrollmentNo, password) => {
        const users = JSON.parse(localStorage.getItem('hms_users'));
        // Normalize input
        const safeEnroll = enrollmentNo.trim().toLowerCase();
        const safePass = password.trim();

        const user = users.find(u => u.enrollmentNo && u.enrollmentNo.trim().toLowerCase() === safeEnroll);

        if (!user) {
            const allStudentIDs = users.filter(u => u.role === 'student').map(u => u.enrollmentNo).join(', ');

            // Check if it is in Pending Registrations
            const regs = JSON.parse(localStorage.getItem('hms_registrations'));
            const pending = regs.find(r => r.enrollmentNo && r.enrollmentNo.trim().toLowerCase() === safeEnroll);

            let extraMsg = "(Did the Warden approve you yet?)";
            if (pending) {
                extraMsg = `\n\n⚠️ IMPORTANT: This ID is still PENDING APPROVAL!\nWarden must go to 'New Registrations' and click Approve.`;
            }

            return { success: false, message: `User not found!\n\nYour Input: "${enrollmentNo}"\n\nValid IDs in System: ${allStudentIDs || 'None'}${extraMsg}` };
        }

        if (user.password !== safePass) {
            return { success: false, message: `Incorrect Password! System expects: "${user.password}"` };
        }

        localStorage.setItem('hms_currentUser', JSON.stringify(user));
        return { success: true, role: 'student' };
    },

    // Warden Login (Name + Mobile -> OTP)
    sendWardenOTP: (name, mobile) => {
        const users = JSON.parse(localStorage.getItem('hms_users'));
        // Relaxed matching for name (contains) to be user friendly
        const user = users.find(u => u.role === 'warden' && u.mobile === mobile && u.name.toLowerCase().includes(name.toLowerCase()));

        if (user) {
            let otp;
            if (mobile === '123456789') {
                otp = '123'; // Hardcoded for Demo
            } else {
                otp = Math.floor(1000 + Math.random() * 9000);
            }

            localStorage.setItem('hms_current_otp', otp);
            localStorage.setItem('hms_temp_mobile', mobile);
            alert(`Hello ${user.name}, Your OTP is: ${otp}`);
            return true;
        }
        return false;
    },

    // Legacy sendOTP (kept if needed, but sendWardenOTP is primary for warden now)
    sendOTP: (mobile) => {
        const users = JSON.parse(localStorage.getItem('hms_users'));
        const user = users.find(u => u.mobile === mobile);

        if (user) {
            const otp = Math.floor(1000 + Math.random() * 9000);
            localStorage.setItem('hms_current_otp', otp);
            localStorage.setItem('hms_temp_mobile', mobile);
            alert(`Your Request OTP is: ${otp}`);
            return true;
        }
        return false;
    },

    verifyOTP: (otp) => {
        const storedOtp = localStorage.getItem('hms_current_otp');
        const mobile = localStorage.getItem('hms_temp_mobile');

        if (otp === storedOtp) {
            const users = JSON.parse(localStorage.getItem('hms_users'));
            const user = users.find(u => u.mobile === mobile);
            localStorage.setItem('hms_currentUser', JSON.stringify(user));
            localStorage.removeItem('hms_current_otp');
            localStorage.removeItem('hms_temp_mobile');
            return { success: true, role: user.role };
        }
        return { success: false };
    },

    checkLoginStatus: (mobile) => {
        const users = JSON.parse(localStorage.getItem('hms_users'));
        const approvedUser = users.find(u => u.mobile === mobile && u.role === 'student');

        if (approvedUser) {
            alert(`✅ ACCOUNT FOUND!\n\nUser: ${approvedUser.name}\nLogin ID: ${approvedUser.enrollmentNo}\nPassword: ${approvedUser.password}\n\nUse these details to login.`);
            return;
        }

        const regs = JSON.parse(localStorage.getItem('hms_registrations'));
        const pending = regs.find(r => r.mobile === mobile);

        if (pending) {
            alert(`⚠️ ACCOUNT PENDING APPROVAL\n\nThe Warden has not approved you yet.\nPlease ask Warden to approve Mobile: ${mobile}`);
            return;
        }

        alert(`❌ NO RECORD FOUND\n\nNo student found with Mobile: ${mobile}.\nPlease register first.`);
    },

    getCurrentUser: () => {
        return JSON.parse(localStorage.getItem('hms_currentUser'));
    },

    logout: () => {
        localStorage.removeItem('hms_currentUser');
        window.location.href = 'index.html';
    },

    debugUsers: () => {
        const users = JSON.parse(localStorage.getItem('hms_users'));
        const list = users.filter(u => u.role === 'student').map(u => `Name: ${u.name} | LoginID: ${u.enrollmentNo} | Pass: ${u.password}`).join('\n');
        alert("VALID LOGIN CREDENTIALS:\n\n" + (list || "No students found."));
    },

    resetData: () => {
        if (confirm('RESET ALL DATA? This will delete all registrations, students, and users. App will restart.')) {
            localStorage.clear();
            location.reload();
        }
    },

    switchRole: (role) => {
        const users = JSON.parse(localStorage.getItem('hms_users'));
        const user = users.find(u => u.role === role);
        if (user) {
            localStorage.setItem('hms_currentUser', JSON.stringify(user));
            window.location.reload();
        }
    },

    // --- Data Service ---
    getStats: () => {
        const students = JSON.parse(localStorage.getItem('hms_students'));
        const rooms = JSON.parse(localStorage.getItem('hms_rooms'));
        const totalCapacity = rooms.reduce((acc, r) => acc + r.capacity, 0);
        const totalOccupied = rooms.reduce((acc, r) => acc + r.occupied, 0);

        return {
            totalStudents: students.length,
            totalRooms: rooms.length,
            availableBeds: totalCapacity - totalOccupied
        };
    },

    getRooms: () => JSON.parse(localStorage.getItem('hms_rooms')),

    addRoom: (room) => {
        const rooms = JSON.parse(localStorage.getItem('hms_rooms'));
        rooms.push(room);
        localStorage.setItem('hms_rooms', JSON.stringify(rooms));
    },

    getStudents: () => JSON.parse(localStorage.getItem('hms_students')),

    addStudent: (student) => {
        const students = JSON.parse(localStorage.getItem('hms_students'));
        const newId = Date.now();
        students.push({ ...student, id: newId, feePaid: 0, feePending: 50000 });
        localStorage.setItem('hms_students', JSON.stringify(students));

        // Also create a user login for them
        const users = JSON.parse(localStorage.getItem('hms_users'));
        users.push({
            id: newId,
            mobile: student.phone, // Phone as mobile
            role: 'student',
            name: student.name,
            password: '123',
            enrollmentNo: 'EN' + newId,
            room: student.room,
            photo: student.photo
        });
        localStorage.setItem('hms_users', JSON.stringify(users));
    },

    deleteStudent: (id) => {
        if (!confirm('Are you sure you want to DELETE this student data? This cannot be undone.')) return;

        // 1. Remove from Students
        let students = JSON.parse(localStorage.getItem('hms_students'));
        students = students.filter(s => s.id !== id);
        localStorage.setItem('hms_students', JSON.stringify(students));

        // 2. Remove from Users (Login)
        let users = JSON.parse(localStorage.getItem('hms_users'));
        users = users.filter(u => u.id !== id);
        localStorage.setItem('hms_users', JSON.stringify(users));

        // 3. Remove Registrations if any pending (sanity check)
        let regs = JSON.parse(localStorage.getItem('hms_registrations'));
        regs = regs.filter(r => r.id !== id);
        localStorage.setItem('hms_registrations', JSON.stringify(regs));

        alert('Student Deleted Successfully.');
    },

    readFileAsBase64: (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
            reader.readAsDataURL(file);
        });
    },

    addComplaint: (complaint) => {
        const complaints = JSON.parse(localStorage.getItem('hms_complaints'));
        complaints.push({ ...complaint, id: Date.now(), status: 'Pending' });
        localStorage.setItem('hms_complaints', JSON.stringify(complaints));
    },

    resolveComplaint: (id) => {
        const complaints = JSON.parse(localStorage.getItem('hms_complaints'));
        const idx = complaints.findIndex(c => c.id == id);
        if (idx > -1) {
            complaints[idx].status = 'Resolved';
            localStorage.setItem('hms_complaints', JSON.stringify(complaints));
            alert('Complaint Resolved!');
        }
    },

    getComplaints: () => JSON.parse(localStorage.getItem('hms_complaints')),

    markAttendance: (studentId, status) => {
        // Simply logging for now, in real app would track dates
        console.log(`Marked ${studentId} as ${status}`);
        alert(`Attendance marked for Student ID: ${studentId}`);
    },

    // Mock Leaves
    getLeaves: () => {
        if (!localStorage.getItem('hms_leaves')) {
            const initialLeaves = [
                {
                    id: 101, student: 'Rahul Patil', enrollmentNo: 'EN123456', destination: 'Satara',
                    departDate: '2024-01-10', returnDate: '2024-01-12', actualReturnDate: '2024-01-12', lateDays: 0,
                    reason: 'Festival', status: 'Approved'
                },
                {
                    id: 102, student: 'Amit Sharma', enrollmentNo: 'EN001', destination: 'Pune',
                    departDate: '2024-02-01', returnDate: '2024-02-03', actualReturnDate: '2024-02-05', lateDays: 2,
                    reason: 'Urgent Work', status: 'Approved'
                },
                {
                    id: 103, student: 'Rahul Patil', enrollmentNo: 'EN123456', destination: 'Mumbai',
                    departDate: '2024-03-05', returnDate: '2024-03-06', actualReturnDate: '2024-03-08', lateDays: 2,
                    reason: 'Wedding', status: 'Approved'
                }
            ];
            localStorage.setItem('hms_leaves', JSON.stringify(initialLeaves));
        }
        return JSON.parse(localStorage.getItem('hms_leaves'));
    },

    requestLeave: (leaveData) => {
        const leaves = JSON.parse(localStorage.getItem('hms_leaves'));
        leaves.push({ ...leaveData, id: Date.now(), status: 'Pending', requestDate: new Date().toLocaleDateString() });
        localStorage.setItem('hms_leaves', JSON.stringify(leaves));

        // Simulate Notification
        alert(`Request Submitted!\nSMS Sent to Parent (${leaveData.parentMobile}): "Your ward ${leaveData.student} has requested leave to visit ${leaveData.destination}."`);
    },

    approveLeave: (id, status) => {
        const leaves = JSON.parse(localStorage.getItem('hms_leaves'));
        const idx = leaves.findIndex(l => l.id == id);
        if (idx > -1) {
            leaves[idx].status = status; // Approved or Rejected
            localStorage.setItem('hms_leaves', JSON.stringify(leaves));

            // Notification
            const student = leaves[idx].student;
            alert(`Leave ${status}!\nSMS Sent to Parent: "Leave request for ${student} has been ${status}."`);
        }
    },

    // Mock Inspections
    getInspections: () => {
        if (!localStorage.getItem('hms_inspections')) {
            localStorage.setItem('hms_inspections', JSON.stringify([]));
        }
        return JSON.parse(localStorage.getItem('hms_inspections'));
    },

    addInspection: (insp) => {
        const insps = JSON.parse(localStorage.getItem('hms_inspections'));
        insps.push({ ...insp, id: Date.now(), date: new Date().toLocaleDateString() });
        localStorage.setItem('hms_inspections', JSON.stringify(insps));
    },

    // Mock Registration Flow
    getRegistrations: () => JSON.parse(localStorage.getItem('hms_registrations')),

    registerStudent: (data) => {
        const regs = JSON.parse(localStorage.getItem('hms_registrations'));
        regs.push({ ...data, id: Date.now(), status: 'Pending' }); // Store all provided fields including enrollmentNo and password
        localStorage.setItem('hms_registrations', JSON.stringify(regs));
    },

    approveRegistration: (id) => {
        const regs = JSON.parse(localStorage.getItem('hms_registrations'));
        const regIndex = regs.findIndex(r => r.id == id);

        if (regIndex > -1) {
            const reg = regs[regIndex];
            const users = JSON.parse(localStorage.getItem('hms_users'));
            const students = JSON.parse(localStorage.getItem('hms_students'));

            // Check if user exists by Mobile OR EnrollmentNo (Prevent duplicate IDs)
            const existingUserIndex = users.findIndex(u => u.mobile === reg.mobile || (u.enrollmentNo && u.enrollmentNo.trim().toLowerCase() === reg.enrollmentNo.trim().toLowerCase()));

            if (existingUserIndex > -1) {
                // UPDATE EXISTING USER
                users[existingUserIndex].password = reg.password;
                users[existingUserIndex].enrollmentNo = reg.enrollmentNo;
                users[existingUserIndex].name = reg.name;
                users[existingUserIndex].room = reg.room;
                users[existingUserIndex].photo = reg.photo || users[existingUserIndex].photo;

                // Update Student Record too
                const existingStudentIndex = students.findIndex(s => s.mobile === reg.mobile || (s.enrollmentNo && s.enrollmentNo.trim().toLowerCase() === reg.enrollmentNo.trim().toLowerCase()));
                if (existingStudentIndex > -1) {
                    students[existingStudentIndex].enrollmentNo = reg.enrollmentNo;
                    students[existingStudentIndex].name = reg.name;
                    students[existingStudentIndex].room = reg.room;
                    // Keep fees/attendance preserved
                }

                alert(`✅ EXISTING STUDENT UPDATED!\n\nCredentials have been changed to:\nID: ${reg.enrollmentNo}\nPass: ${reg.password}`);
            } else {
                // CREATE NEW USER
                users.push({
                    id: reg.id,
                    mobile: reg.mobile,
                    role: 'student',
                    name: reg.name,
                    password: reg.password,
                    enrollmentNo: reg.enrollmentNo,
                    room: reg.room,
                    photo: reg.photo || 'https://via.placeholder.com/150'
                });

                students.push({
                    id: reg.id,
                    enrollmentNo: reg.enrollmentNo,
                    name: reg.name,
                    room: reg.room,
                    mobile: reg.mobile,
                    feePaid: 0,
                    feePending: 50000,
                    guardian: reg.guardian,
                    parentMobile: reg.parentMobile,
                    village: reg.village,
                    address: reg.address,
                    photo: reg.photo || 'https://via.placeholder.com/150'
                });
            }

            localStorage.setItem('hms_users', JSON.stringify(users));
            localStorage.setItem('hms_students', JSON.stringify(students));

            // Remove from pending
            regs.splice(regIndex, 1);
            localStorage.setItem('hms_registrations', JSON.stringify(regs));
        }
    },

    rejectRegistration: (id, reason) => {
        const regs = JSON.parse(localStorage.getItem('hms_registrations'));
        const regIndex = regs.findIndex(r => r.id == id);
        if (regIndex > -1) {
            regs.splice(regIndex, 1);
            localStorage.setItem('hms_registrations', JSON.stringify(regs));
            alert(`Registration Rejected. Reason: ${reason}`);
        }
    }
};

// Initialize DB on load
HMS.init();
