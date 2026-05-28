// public/js/app.js
function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    console.log('Sending login data:', { email, password, role });
    fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
    })
        .then(response => response.json())
        .then(data => {
            if (data.redirectUrl) {
                window.location.href = data.redirectUrl;
            } else {
                alert(data.error || 'Login failed');
            }
        })
        .catch(error => console.error('Login Error:', error));
}

function logout() {
    fetch('/api/auth/logout', { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            window.location.href = data.redirectUrl;
        })
        .catch(error => console.error('Logout Error:', error));
}

function loadStudentProfile() {
  fetch('/api/student/profile')
    .then(response => {
      console.log('Profile Response Status:', response.status, response.statusText);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      console.log('Profile Data:', data);
      if (data.error) {
        console.error('Student Profile Error:', data.error);
        alert(data.error);
        return;
      }
      document.getElementById('studentName').textContent = data.name || 'N/A';
      document.getElementById('studentEmail').textContent = data.email || 'N/A';
      document.getElementById('studentDegree').textContent = data.degree || 'N/A';
    })
    .catch(error => {
      console.error('Student Profile Error:', error);
    });
}

function loadStudentMarks() {
    fetch('/api/student/marks')
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error('Student Marks Error:', data.error);
                alert(data.error);
                return;
            }
            const table = document.getElementById('marksTable');
            table.innerHTML = '';
            data.forEach(mark => {
                const row = `<tr>
                    <td>${mark.subject}</td>
                    <td>${mark.exam_type}</td>
                    <td>${mark.marks_obtained}/${mark.total_marks}</td>
                </tr>`;
                table.innerHTML += row;
            });
        })
        .catch(error => {
            console.error('Student Marks Error:', error);
            alert('Failed to load marks. Please try again.');
        });
}

function loadStudentAttendance() {
  fetch('/api/student/attendance')
    .then(response => response.json())
    .then(data => {
      if (data.error) {
        console.error('Student Attendance Error:', data.error);
        alert(data.error);
        return;
      }
      console.log('Attendance Data:', data);
      const tableBody = document.getElementById('attendanceTableBody');
      tableBody.innerHTML = ''; 

      Object.keys(data).forEach(subject => {
        const subjectData = data[subject];
        const percentage = subjectData.percentage.toFixed(2);
       
        let percentageClass = 'text-danger'; 
        if (percentage >= 75) {
          percentageClass = 'text-success'; 
        } else if (percentage >= 60) {
          percentageClass = 'text-primary'; 
        }
        const row = `
          <tr>
            <td>${subject}</td>
            <td>${subjectData.presentDays || 0}</td>
            <td>${subjectData.absentDays || 0}</td>
            <td>${subjectData.totalDays || 0}</td>
            <td class="${percentageClass}">${percentage}%</td>
          </tr>
        `;
        tableBody.innerHTML += row;
      });
    })
    .catch(error => {
      console.error('Student Attendance Error:', error);
      alert('Failed to load attendance. Please try again.');
    });
}

function loadSubjects(selectId) {
    fetch('/api/subject/list')
        .then(response => response.json())
        .then(data => {
            const select = document.getElementById(selectId);
            select.innerHTML = '<option value="" disabled selected>Select Subject</option>';
            data.forEach(subject => {
                const option = `<option value="${subject.name}">${subject.name}</option>`;
                select.innerHTML += option;
            });
        })
        .catch(error => console.error('Subjects Error:', error));
}

function loadStudentsForAttendance() {
    fetch('/api/faculty/students')
        .then(response => response.json())
        .then(data => {
            const table = document.getElementById('attendanceTable');
            table.innerHTML = '';
            data.forEach(student => {
                const row = `<tr>
                    <td>${student.name}</td>
                    <td>
                        <select class="form-select" data-student-id="${student.id}">
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                        </select>
                    </td>
                </tr>`;
                table.innerHTML += row;
            });
        })
        .catch(error => console.error('Students for Attendance Error:', error));
}

function loadStudentsForMarks() {
    fetch('/api/faculty/students')
        .then(response => response.json())
        .then(data => {
            const select = document.getElementById('student');
            select.innerHTML = '<option value="" disabled selected>Select Student</option>';
            data.forEach(student => {
                const option = `<option value="${student.id}">${student.name} (${student.email})</option>`;
                select.innerHTML += option;
            });
        })
        .catch(error => console.error('Students for Marks Error:', error));
}

function submitAttendance() {
    const subject = document.getElementById('subject').value;
    const date = document.getElementById('date').value;
    const attendanceData = [];
    document.querySelectorAll('#attendanceTable select').forEach(select => {
        attendanceData.push({
            studentId: select.getAttribute('data-student-id'),
            status: select.value
        });
    });
    fetch('/api/faculty/markAttendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, date, attendanceData })
    })
        .then(response => response.json())
        .then(data => alert(data.status || data.error))
        .catch(error => console.error('Submit Attendance Error:', error));
}

document.getElementById('uploadMarksForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const subject = document.getElementById('subject').value;
    const examType = document.getElementById('examType').value;
    const studentId = document.getElementById('student').value;
    const marksObtained = document.getElementById('marksObtained').value;
    const totalMarks = document.getElementById('totalMarks').value;
    fetch('/api/faculty/uploadMarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, examType, studentId, marksObtained, totalMarks })
    })
        .then(response => response.json())
        .then(data => {
            alert(data.status || data.error);
            document.getElementById('uploadMarksForm').reset();
        })
        .catch(error => console.error('Upload Marks Error:', error));
});

function loadStudentsForAdmin() {
    fetch('/api/admin/students')
        .then(response => response.json())
        .then(data => {
            const table = document.getElementById('studentTable');
            table.innerHTML = '';
            data.forEach(student => {
                const row = `<tr>
                    <td>${student.id}</td>
                    <td>${student.name}</td>
                    <td>${student.email}</td>
                    <td>
                        <span class="password-text" data-password="${student.password}">*******</span>
                        <i class="fas fa-eye toggle-password ms-2" style="cursor: pointer;"></i>
                    </td>
                    <td>${student.degree}</td>
                    <td>
                        <button class="btn btn-warning btn-sm me-2" onclick="editStudent(${student.id}, '${student.name}', '${student.email}', '${student.degree}')"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteStudent(${student.id})"><i class="fas fa-trash"></i> Delete</button>
                    </td>
                </tr>`;
                table.innerHTML += row;
            });
            document.querySelectorAll('.toggle-password').forEach(icon => {
                icon.addEventListener('click', function() {
                    const passwordSpan = this.previousElementSibling;
                    const password = passwordSpan.getAttribute('data-password');
                    if (passwordSpan.textContent === '*******') {
                        passwordSpan.textContent = password;
                        this.classList.remove('fa-eye');
                        this.classList.add('fa-eye-slash');
                    } else {
                        passwordSpan.textContent = '*******';
                        this.classList.remove('fa-eye-slash');
                        this.classList.add('fa-eye');
                    }
                });
            });
        })
        .catch(error => console.error('Students for Admin Error:', error));
}

function loadFacultyForAdmin() {
    fetch('/api/admin/faculty')
        .then(response => response.json())
        .then(data => {
            const table = document.getElementById('facultyTable');
            table.innerHTML = '';
            data.forEach(faculty => {
                const row = `<tr>
                    <td>${faculty.id}</td>
                    <td>${faculty.name}</td>
                    <td>${faculty.email}</td>
                    <td>
                        <span class="password-text" data-password="${faculty.password}">*******</span>
                        <i class="fas fa-eye toggle-password ms-2" style="cursor: pointer;"></i>
                    </td>
                    <td>${faculty.subject_taught}</td>
                    <td>
                        <button class="btn btn-warning btn-sm me-2" onclick="editFaculty(${faculty.id}, '${faculty.name}', '${faculty.email}', '${faculty.subject_taught}')"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteFaculty(${faculty.id})"><i class="fas fa-trash"></i> Delete</button>
                    </td>
                </tr>`;
                table.innerHTML += row;
            });
            document.querySelectorAll('.toggle-password').forEach(icon => {
                icon.addEventListener('click', function() {
                    const passwordSpan = this.previousElementSibling;
                    const password = passwordSpan.getAttribute('data-password');
                    if (passwordSpan.textContent === '*******') {
                        passwordSpan.textContent = password;
                        this.classList.remove('fa-eye');
                        this.classList.add('fa-eye-slash');
                    } else {
                        passwordSpan.textContent = '*******';
                        this.classList.remove('fa-eye-slash');
                        this.classList.add('fa-eye');
                    }
                });
            });
        })
        .catch(error => console.error('Faculty for Admin Error:', error));
}

function editStudent(id, name, email, degree) {
    document.getElementById('studentId').value = id;
    document.getElementById('studentName').value = name;
    document.getElementById('studentEmail').value = email;
    document.getElementById('studentDegree').value = degree;
    document.getElementById('studentPassword').value = '';
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        fetch('/api/admin/deleteStudent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
            .then(response => response.json())
            .then(data => {
                alert(data.status || data.error);
                loadStudentsForAdmin();
            })
            .catch(error => console.error('Delete Student Error:', error));
    }
}

function editFaculty(id, name, email, subjectTaught) {
    document.getElementById('facultyId').value = id;
    document.getElementById('facultyName').value = name;
    document.getElementById('facultyEmail').value = email;
    document.getElementById('facultySubject').value = subjectTaught;
    document.getElementById('facultyPassword').value = '';
}

function deleteFaculty(id) {
    if (confirm('Are you sure you want to delete this faculty?')) {
        fetch('/api/admin/deleteFaculty', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
            .then(response => response.json())
            .then(data => {
                alert(data.status || data.error);
                loadFacultyForAdmin();
            })
            .catch(error => console.error('Delete Faculty Error:', error));
    }
}

function loadFacultyProfile() {
    fetch('/api/faculty/profile')
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error('Faculty Profile Error:', data.error);
                alert(data.error);
                return;
            }
            document.getElementById('facultyName').textContent = data.name || 'N/A';
            document.getElementById('facultyEmail').textContent = data.email || 'N/A';
            document.getElementById('facultyCourse').textContent = data.subject_taught || 'N/A';
        })
        .catch(error => {
            console.error('Faculty Profile Error:', error);
            alert('Failed to load profile. Please try again.');
        });
}

function loadFacultyName() {
    fetch('/api/faculty/profile')
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error('Faculty Name Error:', data.error);
                alert(data.error);
                return;
            }
            document.getElementById('facultyName').textContent = data.name || 'N/A';
        })
        .catch(error => {
            console.error('Faculty Name Error:', error);
            alert('Failed to load faculty name. Please try again.');
        });
}

document.getElementById('studentForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('studentId').value;
    const student = {
        id: id ? parseInt(id) : null,
        name: document.getElementById('studentName').value,
        email: document.getElementById('studentEmail').value,
        degree: document.getElementById('studentDegree').value
    };
    const password = document.getElementById('studentPassword').value;
    const endpoint = id ? '/api/admin/updateStudent' : '/api/admin/addStudent';
    fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student, password })
    })
        .then(response => response.json())
        .then(data => {
            alert(data.status || data.error);
            document.getElementById('studentForm').reset();
            document.getElementById('studentId').value = '';
            loadStudentsForAdmin();
        })
        .catch(error => console.error('Student Form Error:', error));
});

document.getElementById('facultyForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('facultyId').value;
    const faculty = {
        id: id ? parseInt(id) : null,
        name: document.getElementById('facultyName').value,
        email: document.getElementById('facultyEmail').value,
        subjectTaught: document.getElementById('facultySubject').value
    };
    const password = document.getElementById('facultyPassword').value;
    const endpoint = id ? '/api/admin/updateFaculty' : '/api/admin/addFaculty';
    fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ faculty, password })
    })
        .then(response => response.json())
        .then(data => {
            alert(data.status || data.error);
            document.getElementById('facultyForm').reset();
            document.getElementById('facultyId').value = '';
            loadFacultyForAdmin();
        })
        .catch(error => console.error('Faculty Form Error:', error));
});

document.getElementById('attendanceForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  submitAttendance();
});

if (document.getElementById('studentProfile')) loadStudentProfile();
if (document.getElementById('marksTable')) loadStudentMarks();
if (document.getElementById('studentAttendance')) loadStudentAttendance();
if (document.getElementById('attendanceTable')) loadStudentsForAttendance();
if (document.getElementById('studentTable')) loadStudentsForAdmin();
if (document.getElementById('facultyTable')) loadFacultyForAdmin();
if (document.getElementById('subject')) loadSubjects('subject');
if (document.getElementById('facultySubject')) loadSubjects('facultySubject');
if (document.getElementById('facultyProfile')) loadFacultyProfile();
if (document.getElementById('student')) loadStudentsForMarks();
if (document.getElementById('facultyName')) loadFacultyName(); 
if (document.getElementById('studentName')) loadStudentProfile();