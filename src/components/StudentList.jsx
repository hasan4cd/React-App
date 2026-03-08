import React, { useEffect, useMemo, useState } from 'react';
import styles from './StudentList.module.css';
import { auth, db } from '../firebaseConfig';
import { collection, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    AdmissionFormPage,
    ClassFormPage,
    ClassListPage,
    ExamSchedulePage,
    FeeSubmissionPage,
    FeeStructurePage,
    FeeVoucherPage,
    SchoolStudentRegistrationPage,
    SchoolTeacherRegistrationPage,
    StudentRegistrationPage,
    SubjectAddPage,
    SubjectListPage,
    SyllabusFormPage,
    SyllabusListPage,
    TeacherListPage,
    TeacherRegistrationPage
} from './routePages/ModuleRoutePages';
import {
    CheckSquare,
    GraduationCap,
    Users,
    BookOpen,
    FileText,
    School,
    Layers,
    CreditCard,
    UserPlus,
    ClipboardList,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Menu,
    Square,
    X
} from 'lucide-react';

function StudentList() {
    const navigate = useNavigate();
    const location = useLocation();
    const [students, setStudents] = useState([]);
    const [openDropdown, setOpenDropdown] = useState('Students');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [selectedStudentIds, setSelectedStudentIds] = useState(() => new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navItems = useMemo(() => ([
        {
            icon: <GraduationCap size={18} />,
            label: 'Students',
            actions: [
                {
                    label: 'Student List',
                    path: '/student-list',
                    description: 'View and manage all enrolled students.'
                },
                {
                    label: 'Student Registration',
                    path: '/student-list/students/registration',
                    description: 'Register a new student in the system.'
                }
            ]
        },
        {
            icon: <Users size={18} />,
            label: 'Teachers',
            actions: [
                {
                    label: 'Teacher Registration',
                    path: '/student-list/teachers/registration',
                    description: 'Add and register new teacher profiles.'
                },
                {
                    label: 'Teacher List',
                    path: '/student-list/teachers/list',
                    description: 'Browse all teachers with profile details.'
                }
            ]
        },
        {
            icon: <BookOpen size={18} />,
            label: 'Subjects',
            actions: [
                {
                    label: 'Subject Add',
                    path: '/student-list/subjects/add',
                    description: 'Create and configure a new subject.'
                },
                {
                    label: 'Subject List',
                    path: '/student-list/subjects/list',
                    description: 'Review all available subjects.'
                }
            ]
        },
        {
            icon: <FileText size={18} />,
            label: 'Syllabus',
            actions: [
                {
                    label: 'Syllabus Form',
                    path: '/student-list/syllabus/form',
                    description: 'Prepare and submit syllabus updates.'
                },
                {
                    label: 'Syllabus List',
                    path: '/student-list/syllabus/list',
                    description: 'View all uploaded syllabus versions.'
                }
            ]
        },
        {
            icon: <School size={18} />,
            label: 'School',
            actions: [
                {
                    label: 'Student Registration',
                    path: '/student-list/school/student-registration',
                    description: 'Open student registration under school module.'
                },
                {
                    label: 'Teacher Registration',
                    path: '/student-list/school/teacher-registration',
                    description: 'Open teacher registration under school module.'
                }
            ]
        },
        {
            icon: <Layers size={18} />,
            label: 'Class',
            actions: [
                {
                    label: 'Class Form',
                    path: '/student-list/classes/form',
                    description: 'Create a class with section setup.'
                },
                {
                    label: 'Class List',
                    path: '/student-list/classes/list',
                    description: 'View and manage all class sections.'
                }
            ]
        },
        {
            icon: <CreditCard size={18} />,
            label: 'Fees',
            actions: [
                {
                    label: 'Fee Structure',
                    path: '/student-list/fees/structure',
                    description: 'Define fee plans and installments.'
                },
                {
                    label: 'Fee Voucher',
                    path: '/student-list/fees/voucher',
                    description: 'Generate and review fee vouchers.'
                },
                {
                    label: 'Fee Submission',
                    path: '/student-list/fees/submission',
                    description: 'Open fee payment submission form.'
                }
            ]
        },
        {
            icon: <UserPlus size={18} />,
            label: 'Admission',
            actions: [
                {
                    label: 'Admission Form',
                    path: '/student-list/admission/form',
                    description: 'Start a new admission application.'
                }
            ]
        },
        {
            icon: <ClipboardList size={18} />,
            label: 'Exam',
            actions: [
                {
                    label: 'Exam Schedule',
                    path: '/student-list/exam/schedule',
                    description: 'Configure and review exam schedules.'
                }
            ]
        },
    ]), []);

    const allActions = useMemo(() => {
        return navItems.flatMap((item) =>
            item.actions.map((action) => ({
                ...action,
                parentLabel: item.label
            }))
        );
    }, [navItems]);

    const currentAction = allActions.find((action) => action.path === location.pathname) || allActions[0];
    const showStudentsTable = currentAction.path === '/student-list';
    const routeComponentMap = useMemo(() => ({
        '/student-list/students/registration': StudentRegistrationPage,
        '/student-list/teachers/registration': TeacherRegistrationPage,
        '/student-list/teachers/list': TeacherListPage,
        '/student-list/subjects/add': SubjectAddPage,
        '/student-list/subjects/list': SubjectListPage,
        '/student-list/syllabus/form': SyllabusFormPage,
        '/student-list/syllabus/list': SyllabusListPage,
        '/student-list/school/student-registration': SchoolStudentRegistrationPage,
        '/student-list/school/teacher-registration': SchoolTeacherRegistrationPage,
        '/student-list/classes/form': ClassFormPage,
        '/student-list/classes/list': ClassListPage,
        '/student-list/fees/structure': FeeStructurePage,
        '/student-list/fees/voucher': FeeVoucherPage,
        '/student-list/fees/submission': FeeSubmissionPage,
        '/student-list/admission/form': AdmissionFormPage,
        '/student-list/exam/schedule': ExamSchedulePage,
    }), []);
    const ActiveRouteComponent = routeComponentMap[currentAction.path] || null;
    const hideTopTitle = currentAction.path === '/student-list/students/registration'
        || currentAction.path === '/student-list/teachers/registration'
        || currentAction.path === '/student-list/subjects/add'
        || currentAction.path === '/student-list/syllabus/form'
        || currentAction.path === '/student-list/classes/form'
        || currentAction.path === '/student-list/admission/form'
        || currentAction.path === '/student-list/exam/schedule'
        || currentAction.path === '/student-list/fees/structure'
        || currentAction.path === '/student-list/fees/voucher'
        || currentAction.path === '/student-list/fees/submission'
        || currentAction.path === '/student-list/school/student-registration'
        || currentAction.path === '/student-list/school/teacher-registration';

    useEffect(() => {
        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (!user) {
                navigate('/', { replace: true });
            }
        });

        return () => unsubscribeAuth();
    }, [navigate]);

    useEffect(() => {
        if (!showStudentsTable) {
            setLoading(false);
            setError(null);
            return;
        }

        setLoading(true);
        const q = collection(db, 'students');
        const unsubscribe = onSnapshot(
            q,
            (querySnapshot) => {
                const studentsData = [];
                querySnapshot.forEach((doc) => {
                    studentsData.push({ id: doc.id, ...doc.data() });
                });
                setStudents(studentsData);
                setLoading(false);
            },
            (snapshotError) => {
                setError(snapshotError.message);
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [showStudentsTable]);

    useEffect(() => {
        if (currentAction?.parentLabel) {
            setOpenDropdown(currentAction.parentLabel);
        }
    }, [currentAction]);

    useEffect(() => {
        const handleEsc = (event) => {
            if (event.key === 'Escape') {
                setIsSidebarOpen(false);
            }
        };

        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/', { replace: true });
        } catch (logoutError) {
            alert(logoutError.message);
        }
    };

    const handleDropdownToggle = (label) => {
        setOpenDropdown((prev) => (prev === label ? null : label));
    };

    const handleActionClick = (path) => {
        navigate(path);
        setIsSidebarOpen(false);
    };

    const toggleStudentSelection = (studentId) => {
        setSelectedStudentIds((prev) => {
            const next = new Set(prev);
            if (next.has(studentId)) {
                next.delete(studentId);
            } else {
                next.add(studentId);
            }
            return next;
        });
    };

    const allStudentsSelected = students.length > 0 && students.every((student) => selectedStudentIds.has(student.id));

    const toggleSelectAllStudents = () => {
        if (allStudentsSelected) {
            setSelectedStudentIds(new Set());
            return;
        }
        setSelectedStudentIds(new Set(students.map((student) => student.id)));
    };

    return (
        <div className={styles.dashboard}>
            <header className={styles.header}>
                <div className={styles.headerLeft}>
                    <button
                        type="button"
                        className={styles.menuToggle}
                        onClick={() => setIsSidebarOpen((prev) => !prev)}
                        aria-label={isSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={isSidebarOpen}
                    >
                        {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                    <GraduationCap size={24} />
                    <span>Learning Managememnt System</span>
                </div>
                <div className={styles.headerRight}>
                    <button
                        type="button"
                        className={styles.profileCircle}
                        onClick={handleLogout}
                        title="Logout"
                    >
                        R
                    </button>
                </div>
            </header>

            <div className={styles.layoutBody}>
                {isSidebarOpen && (
                    <button
                        type="button"
                        className={styles.sidebarBackdrop}
                        aria-label="Close navigation"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.sidebarOpen : ''}`}>
                    {navItems.map((item) => {
                        const isOpen = openDropdown === item.label;
                        const submenuId = `submenu-${item.label.toLowerCase().replace(/\s+/g, '-')}`;

                        return (
                            <div key={item.label} className={styles.navSection}>
                                <button
                                    type="button"
                                    className={`${styles.navItem} ${isOpen ? styles.navItemOpen : ''}`}
                                    onClick={() => handleDropdownToggle(item.label)}
                                    aria-expanded={isOpen}
                                    aria-controls={submenuId}
                                >
                                    <div className={styles.navItemLeft}>
                                        <div className={styles.navIconBox}>{item.icon}</div>
                                        <span className={styles.navTitle}>{item.label}</span>
                                    </div>
                                    <ChevronDown
                                        size={16}
                                        className={`${styles.chevronIcon} ${isOpen ? styles.chevronOpen : ''}`}
                                    />
                                </button>

                                <div
                                    id={submenuId}
                                    className={`${styles.dropdownPanel} ${isOpen ? styles.dropdownOpen : ''}`}
                                >
                                    {item.actions.map((action) => (
                                        <button
                                            key={action.path}
                                            type="button"
                                            className={`${styles.dropdownButton} ${location.pathname === action.path ? styles.dropdownButtonActive : ''}`}
                                            onClick={() => handleActionClick(action.path)}
                                        >
                                            {action.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </aside>

                <main className={styles.mainContent}>
                    {!hideTopTitle && <h1 className={styles.tableTitle}>{currentAction.label}</h1>}

                    {showStudentsTable ? (
                        <>
                            <div className={styles.actionRow}>
                                <button
                                    type="button"
                                    className={styles.addBtn}
                                    onClick={() => handleActionClick('/student-list/students/registration')}
                                >
                                    Add
                                </button>
                            </div>

                            <div className={styles.tableContainer}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th className={styles.checkboxCell}>
                                                <button
                                                    type="button"
                                                    className={styles.checkboxBtn}
                                                    onClick={toggleSelectAllStudents}
                                                    aria-label={allStudentsSelected ? 'Deselect all students' : 'Select all students'}
                                                >
                                                    {allStudentsSelected ? <CheckSquare size={18} /> : <Square size={18} />}
                                                </button>
                                            </th>
                                            <th>ID</th>
                                            <th>First name</th>
                                            <th>Last name</th>
                                            <th>Email</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr><td data-label="" colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Loading students...</td></tr>
                                        ) : error ? (
                                            <tr><td data-label="" colSpan="5" style={{ textAlign: 'center', padding: '20px', color: 'red' }}>Error: {error}</td></tr>
                                        ) : students.length === 0 ? (
                                            <tr><td data-label="" colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No students found.</td></tr>
                                        ) : (
                                            students.map((student) => (
                                                <tr key={student.id}>
                                                    <td data-label="" className={styles.checkboxCell}>
                                                        <button
                                                            type="button"
                                                            className={styles.checkboxBtn}
                                                            onClick={() => toggleStudentSelection(student.id)}
                                                            aria-label={selectedStudentIds.has(student.id) ? `Deselect ${student.firstName || 'student'}` : `Select ${student.firstName || 'student'}`}
                                                        >
                                                            {selectedStudentIds.has(student.id) ? <CheckSquare size={18} /> : <Square size={18} />}
                                                        </button>
                                                    </td>
                                                    <td data-label="ID" className={styles.idCell}>{student.id}</td>
                                                    <td data-label="First name">{student.firstName}</td>
                                                    <td data-label="Last name">{student.lastName}</td>
                                                    <td data-label="Email">{student.email}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>

                                <div className={styles.pagination}>
                                    <div className={styles.rowsControl}>
                                        Rows per page:
                                        <div className={styles.selectWrapper}>
                                            10 <ChevronDown size={14} />
                                        </div>
                                    </div>
                                    <span>1-{students.length} of {students.length}</span>
                                    <div className={styles.pageControls}>
                                        <div className={styles.arrowIcon}><ChevronLeft size={20} /></div>
                                        <div className={styles.arrowIcon} style={{ color: '#008000' }}><ChevronRight size={20} /></div>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        ActiveRouteComponent ? (
                            <ActiveRouteComponent />
                        ) : (
                            <div className={styles.routeCard}>
                                <p className={styles.routeDescription}>{currentAction.description}</p>
                                <div className={styles.routeActions}>
                                    <button
                                        type="button"
                                        className={styles.routeBtn}
                                        onClick={() => handleActionClick('/student-list')}
                                    >
                                        Back to Student List
                                    </button>
                                </div>
                            </div>
                        )
                    )}
                </main>
            </div>
        </div>
    );
}

export default StudentList;
