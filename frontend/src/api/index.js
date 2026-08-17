import api from './axiosConfig';

export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);

// Users
export const getMe = () => api.get('/users/me');
export const updateMe = (data) => api.put('/users/me', data);

// Students
export const getMyStudentProfile = () => api.get('/students/me');
export const getAllStudents = () => api.get('/students');
export const getStudentById = (id) => api.get(`/students/${id}`);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// Courses
export const getAllCourses = () => api.get('/courses');
export const getCourse = (id) => api.get(`/courses/${id}`);
export const createCourse = (data) => api.post('/courses', data);
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data);
export const deleteCourse = (id) => api.delete(`/courses/${id}`);

// Enrollments
export const getMyEnrollments = () => api.get('/enrollments/my');
export const getAllEnrollments = () => api.get('/enrollments');
export const enrollCourse = (data) => api.post('/enrollments', data);
export const dropCourse = (id) => api.delete(`/enrollments/${id}`);

// Grades
export const getMyGrades = (semester) => api.get('/grades/my', { params: semester ? { semester } : {} });
export const getAllGrades = () => api.get('/grades');
export const getStudentGrades = (studentId, semester) => api.get(`/grades/student/${studentId}`, { params: semester ? { semester } : {} });
export const saveGrade = (data) => api.post('/grades', data);
export const deleteGrade = (id) => api.delete(`/grades/${id}`);

// Attendance
export const getMyAttendance = () => api.get('/attendance/my');
export const getMyAttendanceSummary = () => api.get('/attendance/my/summary');
export const getStudentAttendanceSummary = (id) => api.get(`/attendance/student/${id}/summary`);
export const markAttendance = (data) => api.post('/attendance', data);
export const updateAttendance = (id, status) => api.put(`/attendance/${id}`, { status });

// Announcements
export const getAnnouncements = (all = false) => api.get('/announcements', { params: { all } });
export const createAnnouncement = (data) => api.post('/announcements', data);
export const updateAnnouncement = (id, data) => api.put(`/announcements/${id}`, data);
export const deleteAnnouncement = (id) => api.delete(`/announcements/${id}`);

// Assignments
export const getMyAssignments = () => api.get('/assignments/my');
export const getAllAssignments = () => api.get('/assignments');
export const createAssignment = (data) => api.post('/assignments', data);
export const updateAssignment = (id, data) => api.put(`/assignments/${id}`, data);
export const deleteAssignment = (id) => api.delete(`/assignments/${id}`);
export const submitAssignment = (id, data) => api.post(`/assignments/${id}/submit`, data);
export const getSubmissions = (id) => api.get(`/assignments/${id}/submissions`);
export const gradeSubmission = (subId, marks) => api.put(`/assignments/submissions/${subId}/grade`, { marks });

// Fees
export const getMyFees = () => api.get('/fees/my');
export const getAllFees = () => api.get('/fees');
export const createFee = (data) => api.post('/fees', data);
export const payFee = (id, paymentMethod) => api.put(`/fees/${id}/pay`, { paymentMethod });
export const deleteFee = (id) => api.delete(`/fees/${id}`);

// Timetable
export const getMyTimetable = () => api.get('/timetable/my');
export const getAllTimetable = () => api.get('/timetable');
export const createTimetableEntry = (data) => api.post('/timetable', data);
export const updateTimetableEntry = (id, data) => api.put(`/timetable/${id}`, data);
export const deleteTimetableEntry = (id) => api.delete(`/timetable/${id}`);

// Dashboard
export const getDashboardStats = () => api.get('/dashboard');
