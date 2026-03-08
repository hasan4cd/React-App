import { useEffect, useRef, useState } from 'react';
import { CalendarDays, CheckSquare, ChevronDown, ChevronLeft, ChevronRight, Square, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection, onSnapshot, serverTimestamp } from 'firebase/firestore';
import styles from './ModuleRoutePages.module.css';
import { db } from '../../firebaseConfig';

const createInitialValues = (fields) => {
    return fields.reduce((acc, field) => {
        acc[field.name] = '';
        return acc;
    }, {});
};

function FormTemplate({ title, description, fields, submitLabel }) {
    const [formValues, setFormValues] = useState(() => createInitialValues(fields));
    const [message, setMessage] = useState('');

    const handleChange = (name, value) => {
        setFormValues((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setMessage(`${title} submitted successfully.`);
        setFormValues(createInitialValues(fields));
    };

    return (
        <section className={styles.page}>
            <p className={styles.pageDescription}>{description}</p>
            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.formGrid}>
                    {fields.map((field) => (
                        <label key={field.name} className={`${styles.field} ${field.fullWidth ? styles.fullWidth : ''}`}>
                            <span className={styles.label}>{field.label}</span>
                            {field.type === 'select' ? (
                                <select
                                    className={styles.input}
                                    value={formValues[field.name]}
                                    onChange={(e) => handleChange(field.name, e.target.value)}
                                    required
                                >
                                    <option value="">Select {field.label}</option>
                                    {field.options.map((option) => (
                                        <option key={option} value={option}>{option}</option>
                                    ))}
                                </select>
                            ) : field.type === 'textarea' ? (
                                <textarea
                                    className={`${styles.input} ${styles.textarea}`}
                                    value={formValues[field.name]}
                                    onChange={(e) => handleChange(field.name, e.target.value)}
                                    required
                                />
                            ) : (
                                <input
                                    className={styles.input}
                                    type={field.type}
                                    value={formValues[field.name]}
                                    onChange={(e) => handleChange(field.name, e.target.value)}
                                    required
                                />
                            )}
                        </label>
                    ))}
                </div>
                <div className={styles.formActions}>
                    <button type="submit" className={styles.primaryBtn}>{submitLabel}</button>
                </div>
            </form>
            {message && <p className={styles.successMessage}>{message}</p>}
        </section>
    );
}

function RegistrationFormTemplate({
    title,
    fields,
    heading = 'REGISTRATION FORM',
    selectionLabel = 'Gender',
    selectionOptions = [
        { value: 'female', label: 'Female' },
        { value: 'male', label: 'Male' }
    ],
    submitLabel = 'Submit',
    onSubmit,
    onSubmitSuccess,
    successMessageText
}) {
    const [formValues, setFormValues] = useState(() => createInitialValues(fields));
    const [selectedOption, setSelectedOption] = useState('');
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (name, value) => {
        setFormValues((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setIsSubmitting(true);
            setErrorMessage('');

            if (onSubmit) {
                await onSubmit({
                    ...formValues,
                    selection: selectedOption
                });
            }

            setMessage(successMessageText || `${title} submitted successfully.`);
            setFormValues(createInitialValues(fields));
            setSelectedOption('');

            if (onSubmitSuccess) {
                onSubmitSuccess();
            }
        } catch (submitError) {
            setErrorMessage(submitError?.message || 'Failed to submit the form. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className={styles.registrationPage}>
            <form className={styles.registrationForm} onSubmit={handleSubmit}>
                <h2 className={styles.registrationTitle}>{heading}</h2>

                {fields.map((field) => (
                    <label key={field.name} className={styles.registrationField}>
                        <span className={styles.registrationLabel}>{field.label}:</span>
                        <input
                            className={styles.registrationInput}
                            type={field.type}
                            placeholder={field.placeholder || `Enter your ${field.label.toLowerCase()}`}
                            value={formValues[field.name]}
                            onChange={(e) => handleChange(field.name, e.target.value)}
                            required
                        />
                    </label>
                ))}

                <div className={styles.genderSection}>
                    <span className={styles.genderTitle}>{selectionLabel}</span>
                    {selectionOptions.map((option) => (
                        <label key={option.value} className={styles.genderOption}>
                            <input
                                type="radio"
                                name={`${title}-selection`}
                                value={option.value}
                                checked={selectedOption === option.value}
                                onChange={(e) => setSelectedOption(e.target.value)}
                                required
                            />
                            {option.label}
                        </label>
                    ))}
                </div>

                <button type="submit" className={styles.registrationSubmit} disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : submitLabel}
                </button>
                {errorMessage && <p className={styles.errorMessage}>{errorMessage}</p>}
                {message && <p className={styles.successMessage}>{message}</p>}
            </form>
        </section>
    );
}

function SyllabusAddTemplate({
    onSubmit,
    onSubmitSuccess,
    successMessageText = 'Syllabus submitted successfully.'
}) {
    const [formValues, setFormValues] = useState({
        subjectName: '',
        className: '',
    });
    const [selectedPdfName, setSelectedPdfName] = useState('');
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef(null);

    const handleChange = (name, value) => {
        setFormValues((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];
        setSelectedPdfName(file ? file.name : '');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setIsSubmitting(true);
            setErrorMessage('');

            if (onSubmit) {
                await onSubmit({
                    ...formValues,
                    pdfName: selectedPdfName
                });
            }

            setMessage(successMessageText);
            setFormValues({ subjectName: '', className: '' });
            setSelectedPdfName('');
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            if (onSubmitSuccess) {
                onSubmitSuccess();
            }
        } catch (submitError) {
            setErrorMessage(submitError?.message || 'Failed to submit the form. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className={styles.registrationPage}>
            <form className={styles.registrationForm} onSubmit={handleSubmit}>
                <h2 className={styles.registrationTitle}>Syllabus Add</h2>

                <label className={styles.registrationField}>
                    <span className={styles.registrationLabel}>Subject Name:</span>
                    <input
                        className={styles.registrationInput}
                        type="text"
                        placeholder="Enter your subjectname"
                        value={formValues.subjectName}
                        onChange={(e) => handleChange('subjectName', e.target.value)}
                        required
                    />
                </label>

                <label className={styles.registrationField}>
                    <span className={styles.registrationLabel}>Class:</span>
                    <input
                        className={styles.registrationInput}
                        type="text"
                        placeholder="Enter your class"
                        value={formValues.className}
                        onChange={(e) => handleChange('className', e.target.value)}
                        required
                    />
                </label>

                <label className={styles.syllabusUploadBtn}>
                    <Upload size={22} />
                    Upload PDF
                    <input
                        ref={fileInputRef}
                        className={styles.hiddenFileInput}
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleFileChange}
                        required
                    />
                </label>
                {selectedPdfName && <p className={styles.fileNameText}>{selectedPdfName}</p>}

                <button
                    type="submit"
                    className={`${styles.registrationSubmit} ${styles.syllabusAddSubmit}`}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Submitting...' : 'ADD'}
                </button>
                {errorMessage && <p className={styles.errorMessage}>{errorMessage}</p>}
                {message && <p className={styles.successMessage}>{message}</p>}
            </form>
        </section>
    );
}

function AdmissionStyleFormTemplate({
    heading = 'ADMISSION FORM',
    successMessageText = 'Admission form submitted successfully.',
    onSubmit,
    onSubmitSuccess
}) {
    const [formValues, setFormValues] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        dob: '',
        qualification: '',
    });
    const [gender, setGender] = useState('');
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (name, value) => {
        setFormValues((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setIsSubmitting(true);
            setErrorMessage('');

            if (onSubmit) {
                await onSubmit({
                    ...formValues,
                    gender
                });
            }

            setMessage(successMessageText);
            setFormValues({
                firstName: '',
                lastName: '',
                email: '',
                phoneNumber: '',
                dob: '',
                qualification: '',
            });
            setGender('');

            if (onSubmitSuccess) {
                onSubmitSuccess();
            }
        } catch (submitError) {
            setErrorMessage(submitError?.message || 'Failed to submit the form. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className={styles.registrationPage}>
            <form className={styles.registrationForm} onSubmit={handleSubmit}>
                <h2 className={styles.registrationTitle}>{heading}</h2>

                <label className={styles.registrationField}>
                    <span className={styles.registrationLabel}>FirstName:</span>
                    <input
                        className={styles.registrationInput}
                        type="text"
                        placeholder="Enter your firstname"
                        value={formValues.firstName}
                        onChange={(e) => handleChange('firstName', e.target.value)}
                        required
                    />
                </label>

                <label className={styles.registrationField}>
                    <span className={styles.registrationLabel}>LastName:</span>
                    <input
                        className={styles.registrationInput}
                        type="text"
                        placeholder="Enter your lastname"
                        value={formValues.lastName}
                        onChange={(e) => handleChange('lastName', e.target.value)}
                        required
                    />
                </label>

                <label className={styles.registrationField}>
                    <span className={styles.registrationLabel}>Email:</span>
                    <input
                        className={styles.registrationInput}
                        type="email"
                        placeholder="Enter your email"
                        value={formValues.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        required
                    />
                </label>

                <label className={styles.registrationField}>
                    <span className={styles.registrationLabel}>PhoneNumber:</span>
                    <input
                        className={styles.registrationInput}
                        type="tel"
                        placeholder="Enter your phone number"
                        value={formValues.phoneNumber}
                        onChange={(e) => handleChange('phoneNumber', e.target.value)}
                        required
                    />
                </label>

                <label className={styles.registrationField}>
                    <span className={styles.registrationLabel}>Date Of Birth:</span>
                    <div className={styles.dateInputWrapper}>
                        <input
                            className={`${styles.registrationInput} ${styles.dateInput}`}
                            type="text"
                            placeholder="MM/DD/YYYY"
                            value={formValues.dob}
                            onChange={(e) => handleChange('dob', e.target.value)}
                            required
                        />
                        <CalendarDays size={24} className={styles.dateIcon} />
                    </div>
                </label>

                <label className={styles.registrationField}>
                    <span className={styles.registrationLabel}>Qualification:</span>
                    <input
                        className={styles.registrationInput}
                        type="text"
                        placeholder="Enter your qualification"
                        value={formValues.qualification}
                        onChange={(e) => handleChange('qualification', e.target.value)}
                        required
                    />
                </label>

                <div className={styles.genderSection}>
                    <span className={styles.genderTitle}>Gender</span>
                    <label className={styles.genderOption}>
                        <input
                            type="radio"
                            name="class-form-gender"
                            value="female"
                            checked={gender === 'female'}
                            onChange={(e) => setGender(e.target.value)}
                            required
                        />
                        Female
                    </label>
                    <label className={styles.genderOption}>
                        <input
                            type="radio"
                            name="class-form-gender"
                            value="male"
                            checked={gender === 'male'}
                            onChange={(e) => setGender(e.target.value)}
                            required
                        />
                        Male
                    </label>
                </div>

                <button type="submit" className={styles.registrationSubmit} disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
                {errorMessage && <p className={styles.errorMessage}>{errorMessage}</p>}
                {message && <p className={styles.successMessage}>{message}</p>}
            </form>
        </section>
    );
}

function ListTemplate({
    columns,
    rows,
    addPath,
    addLabel = 'Add',
    loading = false,
    error = '',
    emptyMessage = 'No records found.'
}) {
    const navigate = useNavigate();
    const [selectedRowIds, setSelectedRowIds] = useState(() => new Set());
    const rowsPerPage = 10;
    const showingRows = Math.min(rowsPerPage, rows.length);
    const allRowsSelected = rows.length > 0 && rows.every((row) => selectedRowIds.has(row.id));

    const toggleRowSelection = (rowId) => {
        setSelectedRowIds((prev) => {
            const next = new Set(prev);
            if (next.has(rowId)) {
                next.delete(rowId);
            } else {
                next.add(rowId);
            }
            return next;
        });
    };

    const toggleSelectAllRows = () => {
        if (allRowsSelected) {
            setSelectedRowIds(new Set());
            return;
        }
        setSelectedRowIds(new Set(rows.map((row) => row.id)));
    };

    return (
        <section className={styles.teacherListPage}>
            <div className={styles.teacherActionRow}>
                <button
                    type="button"
                    className={styles.teacherAddBtn}
                    onClick={() => navigate(addPath)}
                >
                    {addLabel}
                </button>
            </div>

            <div className={styles.teacherTableCard}>
                <table className={styles.teacherTable}>
                    <thead>
                        <tr>
                            <th className={styles.teacherCheckboxCell}>
                                <button
                                    type="button"
                                    className={styles.teacherCheckboxBtn}
                                    onClick={toggleSelectAllRows}
                                    aria-label={allRowsSelected ? 'Deselect all rows' : 'Select all rows'}
                                >
                                    {allRowsSelected ? <CheckSquare size={18} /> : <Square size={18} />}
                                </button>
                            </th>
                            <th>ID</th>
                            {columns.map((column) => (
                                <th key={column}>{column}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td data-label="" colSpan={columns.length + 2} className={styles.teacherStatusCell}>Loading data...</td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td data-label="" colSpan={columns.length + 2} className={`${styles.teacherStatusCell} ${styles.teacherErrorCell}`}>Error: {error}</td>
                            </tr>
                        ) : rows.length === 0 ? (
                            <tr>
                                <td data-label="" colSpan={columns.length + 2} className={styles.teacherStatusCell}>{emptyMessage}</td>
                            </tr>
                        ) : (
                            rows.map((row) => (
                                <tr key={row.id}>
                                    <td data-label="" className={styles.teacherCheckboxCell}>
                                        <button
                                            type="button"
                                            className={styles.teacherCheckboxBtn}
                                            onClick={() => toggleRowSelection(row.id)}
                                            aria-label={selectedRowIds.has(row.id) ? 'Deselect row' : 'Select row'}
                                        >
                                            {selectedRowIds.has(row.id) ? <CheckSquare size={18} /> : <Square size={18} />}
                                        </button>
                                    </td>
                                    <td data-label="ID" className={styles.teacherIdCell}>{row.id}</td>
                                    {row.cells.map((cell, cellIndex) => (
                                        <td data-label={columns[cellIndex]} key={`${row.id}-${cellIndex}`}>{cell}</td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                <div className={styles.teacherPagination}>
                    <div className={styles.teacherRowsControl}>
                        Rows per page:
                        <div className={styles.teacherSelectWrapper}>
                            10 <ChevronDown size={14} />
                        </div>
                    </div>
                    <span>
                        {rows.length === 0 ? '0-0' : `1-${showingRows}`} of {rows.length}
                    </span>
                    <div className={styles.teacherPageControls}>
                        <div className={styles.teacherArrowIcon}><ChevronLeft size={20} /></div>
                        <div className={`${styles.teacherArrowIcon} ${styles.teacherArrowActive}`}><ChevronRight size={20} /></div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export function StudentRegistrationPage() {
    const navigate = useNavigate();

    const handleStudentRegistration = async (formData) => {
        const payload = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim().toLowerCase(),
            className: formData.className.trim(),
            gender: formData.selection,
            createdAt: serverTimestamp(),
        };

        await addDoc(collection(db, 'students'), payload);
    };

    return (
        <RegistrationFormTemplate
            title="Student Registration"
            onSubmit={handleStudentRegistration}
            onSubmitSuccess={() => navigate('/student-list')}
            successMessageText="Student registered successfully."
            fields={[
                { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'Enter your firstname' },
                { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Enter your lastname' },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email' },
                { name: 'className', label: 'Class', type: 'text', placeholder: 'Enter your classname' }
            ]}
        />
    );
}

export function TeacherRegistrationPage() {
    const navigate = useNavigate();

    const handleTeacherRegistration = async (formData) => {
        const payload = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim().toLowerCase(),
            subject: formData.subject.trim(),
            gender: formData.selection,
            createdAt: serverTimestamp(),
        };

        await addDoc(collection(db, 'teachers'), payload);
    };

    return (
        <RegistrationFormTemplate
            title="Teacher Registration"
            onSubmit={handleTeacherRegistration}
            onSubmitSuccess={() => navigate('/student-list/teachers/list')}
            successMessageText="Teacher registered successfully."
            fields={[
                { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'Enter your firstname' },
                { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Enter your lastname' },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email' },
                { name: 'subject', label: 'Subject', type: 'text', placeholder: 'Enter your subject' }
            ]}
        />
    );
}

export function TeacherListPage() {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const teachersCollection = collection(db, 'teachers');

        const unsubscribe = onSnapshot(
            teachersCollection,
            (querySnapshot) => {
                const teachersData = [];
                querySnapshot.forEach((doc) => {
                    teachersData.push({ id: doc.id, ...doc.data() });
                });
                setTeachers(teachersData);
                setLoading(false);
            },
            (snapshotError) => {
                setError(snapshotError.message);
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const teacherRows = teachers.map((teacher) => ({
        id: teacher.id,
        cells: [
            teacher.firstName || '-',
            teacher.lastName || '-',
            teacher.email || '-'
        ]
    }));

    return (
        <ListTemplate
            addPath="/student-list/teachers/registration"
            columns={['First name', 'Last name', 'Email']}
            rows={teacherRows}
            loading={loading}
            error={error}
            emptyMessage="No teachers found."
        />
    );
}

export function SubjectAddPage() {
    const navigate = useNavigate();

    const handleSubjectAdd = async (formData) => {
        const payload = {
            subjectName: formData.subjectName.trim(),
            className: formData.className.trim(),
            group: formData.selection,
            createdAt: serverTimestamp(),
        };

        await addDoc(collection(db, 'subjects'), payload);
    };

    return (
        <RegistrationFormTemplate
            title="Add Subject"
            onSubmit={handleSubjectAdd}
            onSubmitSuccess={() => navigate('/student-list/subjects/list')}
            successMessageText="Subject added successfully."
            heading="Subject Add"
            selectionLabel="Select Group"
            selectionOptions={[
                { value: 'general-science', label: 'GeneralScience' },
                { value: 'pre-engineering', label: 'Pre-Engineering' }
            ]}
            submitLabel="ADD"
            fields={[
                { name: 'subjectName', label: 'Subject Name', type: 'text', placeholder: 'Enter your subjectname' },
                { name: 'className', label: 'Class', type: 'text', placeholder: 'Enter your class' }
            ]}
        />
    );
}

export function SubjectListPage() {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const subjectsCollection = collection(db, 'subjects');

        const unsubscribe = onSnapshot(
            subjectsCollection,
            (querySnapshot) => {
                const subjectsData = [];
                querySnapshot.forEach((doc) => {
                    subjectsData.push({ id: doc.id, ...doc.data() });
                });
                setSubjects(subjectsData);
                setLoading(false);
            },
            (snapshotError) => {
                setError(snapshotError.message);
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const subjectRows = subjects.map((subject) => ({
        id: subject.id,
        cells: [
            subject.subjectName || '-',
            subject.className || '-',
            subject.group || '-'
        ]
    }));

    return (
        <ListTemplate
            addPath="/student-list/subjects/add"
            columns={['Subject name', 'Class', 'Group']}
            rows={subjectRows}
            loading={loading}
            error={error}
            emptyMessage="No subjects found."
        />
    );
}

export function SyllabusFormPage() {
    const navigate = useNavigate();

    const handleSyllabusAdd = async (formData) => {
        const payload = {
            subjectName: formData.subjectName.trim(),
            className: formData.className.trim(),
            pdfName: formData.pdfName,
            createdAt: serverTimestamp(),
        };

        await addDoc(collection(db, 'syllabus'), payload);
    };

    return (
        <SyllabusAddTemplate
            onSubmit={handleSyllabusAdd}
            onSubmitSuccess={() => navigate('/student-list/syllabus/list')}
            successMessageText="Syllabus added successfully."
        />
    );
}

export function SyllabusListPage() {
    const [syllabusItems, setSyllabusItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const syllabusCollection = collection(db, 'syllabus');

        const unsubscribe = onSnapshot(
            syllabusCollection,
            (querySnapshot) => {
                const syllabusData = [];
                querySnapshot.forEach((doc) => {
                    syllabusData.push({ id: doc.id, ...doc.data() });
                });
                setSyllabusItems(syllabusData);
                setLoading(false);
            },
            (snapshotError) => {
                setError(snapshotError.message);
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const syllabusRows = syllabusItems.map((item) => ({
        id: item.id,
        cells: [
            item.subjectName || '-',
            item.className || '-',
            item.pdfName || '-'
        ]
    }));

    return (
        <ListTemplate
            addPath="/student-list/syllabus/form"
            columns={['Subject name', 'Class', 'PDF file']}
            rows={syllabusRows}
            loading={loading}
            error={error}
            emptyMessage="No syllabus records found."
        />
    );
}

export function SchoolStudentRegistrationPage() {
    const navigate = useNavigate();

    const handleSchoolStudentRegistration = async (formData) => {
        const payload = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim().toLowerCase(),
            className: formData.className.trim(),
            gender: formData.selection,
            createdAt: serverTimestamp(),
        };

        await addDoc(collection(db, 'students'), payload);
    };

    return (
        <RegistrationFormTemplate
            title="School Student Registration"
            onSubmit={handleSchoolStudentRegistration}
            onSubmitSuccess={() => navigate('/student-list')}
            successMessageText="School student registered successfully."
            fields={[
                { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'Enter your firstname' },
                { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Enter your lastname' },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email' },
                { name: 'className', label: 'Class', type: 'text', placeholder: 'Enter your classname' }
            ]}
        />
    );
}

export function SchoolTeacherRegistrationPage() {
    const navigate = useNavigate();

    const handleSchoolTeacherRegistration = async (formData) => {
        const payload = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim().toLowerCase(),
            subject: formData.subject.trim(),
            gender: formData.selection,
            createdAt: serverTimestamp(),
        };

        await addDoc(collection(db, 'teachers'), payload);
    };

    return (
        <RegistrationFormTemplate
            title="School Teacher Registration"
            onSubmit={handleSchoolTeacherRegistration}
            onSubmitSuccess={() => navigate('/student-list/teachers/list')}
            successMessageText="School teacher registered successfully."
            fields={[
                { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'Enter your firstname' },
                { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Enter your lastname' },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email' },
                { name: 'subject', label: 'Subject', type: 'text', placeholder: 'Enter your subject' }
            ]}
        />
    );
}

export function ClassFormPage() {
    const navigate = useNavigate();

    const handleClassFormSubmit = async (formData) => {
        const payload = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim().toLowerCase(),
            phoneNumber: formData.phoneNumber.trim(),
            dob: formData.dob.trim(),
            qualification: formData.qualification.trim(),
            gender: formData.gender,
            createdAt: serverTimestamp(),
        };

        await addDoc(collection(db, 'classes'), payload);
    };

    return (
        <AdmissionStyleFormTemplate
            heading="ADMISSION FORM"
            successMessageText="Class form submitted successfully."
            onSubmit={handleClassFormSubmit}
            onSubmitSuccess={() => navigate('/student-list/classes/list')}
        />
    );
}

export function ClassListPage() {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const classesCollection = collection(db, 'classes');

        const unsubscribe = onSnapshot(
            classesCollection,
            (querySnapshot) => {
                const classesData = [];
                querySnapshot.forEach((doc) => {
                    classesData.push({ id: doc.id, ...doc.data() });
                });
                setClasses(classesData);
                setLoading(false);
            },
            (snapshotError) => {
                setError(snapshotError.message);
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const classRows = classes.map((item) => ({
        id: item.id,
        cells: [
            item.firstName || '-',
            item.lastName || '-',
            item.email || '-',
            item.qualification || '-'
        ]
    }));

    return (
        <ListTemplate
            addPath="/student-list/classes/form"
            columns={['First name', 'Last name', 'Email', 'Qualification']}
            rows={classRows}
            loading={loading}
            error={error}
            emptyMessage="No classes found."
        />
    );
}

export function FeeStructurePage() {
    const feeStructure = [
        { className: 'Class 1', monthlyFee: 500, yearlyFee: 6000 },
        { className: 'Class 2', monthlyFee: 600, yearlyFee: 7200 },
        { className: 'Class 3', monthlyFee: 700, yearlyFee: 8400 },
        { className: 'Class 4', monthlyFee: 800, yearlyFee: 9600 },
        { className: 'Class 5', monthlyFee: 900, yearlyFee: 10800 },
        { className: 'Class 6', monthlyFee: 1000, yearlyFee: 12000 },
        { className: 'Class 7', monthlyFee: 1100, yearlyFee: 13200 },
        { className: 'Class 8', monthlyFee: 1200, yearlyFee: 14400 },
        { className: 'Class 9', monthlyFee: 1300, yearlyFee: 15600 },
        { className: 'Class 10', monthlyFee: 1400, yearlyFee: 16800 },
    ];

    return (
        <section className={styles.feeStructurePage}>
            <div className={styles.feeStructureContainer}>
                <h2 className={styles.feeStructureTitle}>Fees Structure</h2>

                <div className={styles.feeCardList}>
                    {feeStructure.map((item) => (
                        <article key={item.className} className={styles.feeCard}>
                            <h3 className={styles.feeCardClass}>{item.className}</h3>

                            <div className={styles.feeCardRow}>
                                <span className={`${styles.feeCardLabel} ${styles.feeCardLabelMonthly}`}>Monthly Fee:</span>
                                <span className={`${styles.feeCardValue} ${styles.feeCardValueMonthly}`}>Rs:{item.monthlyFee}</span>
                            </div>

                            <div className={styles.feeCardRow}>
                                <span className={styles.feeCardLabel}>Yearly Fee:</span>
                                <span className={styles.feeCardValue}>Rs:{item.yearlyFee}</span>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function FeeSubmissionPage() {
    const [paymentValues, setPaymentValues] = useState({
        name: '',
        className: '',
        amount: '',
        paymentMethod: ''
    });
    const [message, setMessage] = useState('');

    const handlePaymentChange = (name, value) => {
        setPaymentValues((prev) => ({ ...prev, [name]: value }));
    };

    const handlePaymentSubmit = (event) => {
        event.preventDefault();
        setMessage('Payment submitted successfully.');
        setPaymentValues({
            name: '',
            className: '',
            amount: '',
            paymentMethod: ''
        });
    };

    return (
        <section className={styles.feePaymentPage}>
            <div className={styles.feePaymentCard}>
                <h2 className={styles.feePaymentTitle}>Fee Submission</h2>

                <form className={styles.feePaymentForm} onSubmit={handlePaymentSubmit}>
                    <input
                        className={`${styles.feePaymentInput} ${styles.feePaymentInputRequired}`}
                        type="text"
                        placeholder="Name *"
                        value={paymentValues.name}
                        onChange={(event) => handlePaymentChange('name', event.target.value)}
                        required
                    />

                    <input
                        className={styles.feePaymentInput}
                        type="text"
                        placeholder="Class"
                        value={paymentValues.className}
                        onChange={(event) => handlePaymentChange('className', event.target.value)}
                        required
                    />

                    <input
                        className={styles.feePaymentInput}
                        type="number"
                        placeholder="Amount"
                        value={paymentValues.amount}
                        onChange={(event) => handlePaymentChange('amount', event.target.value)}
                        required
                    />

                    <select
                        className={`${styles.feePaymentInput} ${styles.feePaymentSelect} ${!paymentValues.paymentMethod ? styles.feePaymentInputRequired : ''}`}
                        value={paymentValues.paymentMethod}
                        onChange={(event) => handlePaymentChange('paymentMethod', event.target.value)}
                        required
                    >
                        <option value="">Payment Method *</option>
                        <option value="cash">Cash</option>
                        <option value="bank-transfer">Bank Transfer</option>
                        <option value="credit-card">Credit Card</option>
                        <option value="debit-card">Debit Card</option>
                        <option value="jazzcash">JazzCash</option>
                        <option value="easypaisa">Easypaisa</option>
                    </select>

                    <button type="submit" className={styles.feePaymentSubmitBtn}>Submit Payment</button>
                </form>

                {message && <p className={styles.successMessage}>{message}</p>}
            </div>
        </section>
    );
}

export function FeeVoucherPage() {
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [paymentValues, setPaymentValues] = useState({
        name: '',
        className: '',
        amount: '',
        paymentMethod: ''
    });
    const feeVouchers = [
        { className: 'Class 1', monthlyFee: 500, yearlyFee: 6000 },
        { className: 'Class 2', monthlyFee: 600, yearlyFee: 7200 },
        { className: 'Class 3', monthlyFee: 700, yearlyFee: 8400 },
        { className: 'Class 4', monthlyFee: 800, yearlyFee: 9600 },
        { className: 'Class 5', monthlyFee: 900, yearlyFee: 10800 },
        { className: 'Class 6', monthlyFee: 1000, yearlyFee: 12000 },
        { className: 'Class 7', monthlyFee: 1100, yearlyFee: 13200 },
        { className: 'Class 8', monthlyFee: 1200, yearlyFee: 14400 },
        { className: 'Class 9', monthlyFee: 1300, yearlyFee: 15600 },
        { className: 'Class 10', monthlyFee: 1400, yearlyFee: 16800 },
    ];

    const handlePayNow = (item) => {
        setPaymentValues({
            name: '',
            className: item.className,
            amount: String(item.monthlyFee),
            paymentMethod: ''
        });
        setShowPaymentForm(true);
    };

    const handlePaymentChange = (name, value) => {
        setPaymentValues((prev) => ({ ...prev, [name]: value }));
    };

    const handlePaymentSubmit = (event) => {
        event.preventDefault();
        setShowPaymentForm(false);
        setPaymentValues({
            name: '',
            className: '',
            amount: '',
            paymentMethod: ''
        });
    };

    if (showPaymentForm) {
        return (
            <section className={styles.feePaymentPage}>
                <div className={styles.feePaymentCard}>
                    <h2 className={styles.feePaymentTitle}>Payment for</h2>

                    <form className={styles.feePaymentForm} onSubmit={handlePaymentSubmit}>
                        <input
                            className={`${styles.feePaymentInput} ${styles.feePaymentInputRequired}`}
                            type="text"
                            placeholder="Name *"
                            value={paymentValues.name}
                            onChange={(event) => handlePaymentChange('name', event.target.value)}
                            required
                        />

                        <input
                            className={styles.feePaymentInput}
                            type="text"
                            placeholder="Class"
                            value={paymentValues.className}
                            onChange={(event) => handlePaymentChange('className', event.target.value)}
                            required
                        />

                        <input
                            className={styles.feePaymentInput}
                            type="number"
                            placeholder="Amount"
                            value={paymentValues.amount}
                            onChange={(event) => handlePaymentChange('amount', event.target.value)}
                            required
                        />

                        <select
                            className={`${styles.feePaymentInput} ${styles.feePaymentSelect} ${!paymentValues.paymentMethod ? styles.feePaymentInputRequired : ''}`}
                            value={paymentValues.paymentMethod}
                            onChange={(event) => handlePaymentChange('paymentMethod', event.target.value)}
                            required
                        >
                            <option value="">Payment Method *</option>
                            <option value="cash">Cash</option>
                            <option value="bank-transfer">Bank Transfer</option>
                            <option value="credit-card">Credit Card</option>
                            <option value="debit-card">Debit Card</option>
                            <option value="jazzcash">JazzCash</option>
                            <option value="easypaisa">Easypaisa</option>
                        </select>

                        <button type="submit" className={styles.feePaymentSubmitBtn}>Submit Payment</button>
                    </form>
                </div>
            </section>
        );
    }

    return (
        <section className={styles.feeVoucherPage}>
            <div className={styles.feeVoucherContainer}>
                <h2 className={styles.feeVoucherTitle}>Fees Voucher</h2>

                <div className={styles.feeVoucherList}>
                    {feeVouchers.map((item) => (
                        <article key={item.className} className={styles.feeVoucherCard}>
                            <p className={styles.feeVoucherCardTitle}>Fee Voucher - {item.className}</p>

                            <div className={styles.feeVoucherRow}>
                                <span className={styles.feeVoucherLabel}>Class:</span>
                                <span className={styles.feeVoucherValue}>{item.className}</span>
                            </div>

                            <div className={styles.feeVoucherRow}>
                                <span className={styles.feeVoucherLabel}>Monthly Fee:</span>
                                <span className={styles.feeVoucherValue}>{item.monthlyFee}</span>
                            </div>

                            <div className={styles.feeVoucherRow}>
                                <span className={styles.feeVoucherLabel}>Yearly Fee:</span>
                                <span className={styles.feeVoucherValue}>{item.yearlyFee}</span>
                            </div>

                            <div className={styles.feeVoucherAction}>
                                <button
                                    type="button"
                                    className={styles.feeVoucherBtn}
                                    onClick={() => handlePayNow(item)}
                                >
                                    Pay Now
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function AdmissionFormPage() {
    const handleAdmissionFormSubmit = async (formData) => {
        const payload = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim().toLowerCase(),
            phoneNumber: formData.phoneNumber.trim(),
            dob: formData.dob.trim(),
            qualification: formData.qualification.trim(),
            gender: formData.gender,
            createdAt: serverTimestamp(),
        };

        await addDoc(collection(db, 'admissions'), payload);
    };

    return (
        <AdmissionStyleFormTemplate
            heading="ADMISSION FORM"
            successMessageText="Admission form submitted successfully."
            onSubmit={handleAdmissionFormSubmit}
        />
    );
}

export function ExamSchedulePage() {
    const schedules = [
        { subject: 'Class 1 - Mathematics', date: '2024-08-15', startTime: '09:00 AM', endTime: '12:00 PM' },
        { subject: 'Class 1 - English', date: '2024-08-16', startTime: '10:00 AM', endTime: '01:00 PM' },
        { subject: 'Class 2 - Science', date: '2024-08-17', startTime: '09:30 AM', endTime: '12:30 PM' },
        { subject: 'Class 2 - History', date: '2024-08-18', startTime: '11:00 AM', endTime: '02:00 PM' },
        { subject: 'Class 3 - Geography', date: '2024-08-19', startTime: '01:00 PM', endTime: '04:00 PM' },
        { subject: 'Class 3 - Physics', date: '2024-08-20', startTime: '02:00 PM', endTime: '05:00 PM' },
        { subject: 'Class 4 - Chemistry', date: '2024-08-21', startTime: '03:00 PM', endTime: '06:00 PM' },
        { subject: 'Class 5 - Mathematics', date: '2024-08-22', startTime: '09:00 AM', endTime: '12:00 PM' },
        { subject: 'Class 5 - English', date: '2024-08-23', startTime: '10:00 AM', endTime: '01:00 PM' },
        { subject: 'Class 6 - Science', date: '2024-08-24', startTime: '09:30 AM', endTime: '12:30 PM' },
        { subject: 'Class 6 - History', date: '2024-08-25', startTime: '11:00 AM', endTime: '02:00 PM' },
        { subject: 'Class 7 - Geography', date: '2024-08-26', startTime: '01:00 PM', endTime: '04:00 PM' },
        { subject: 'Class 7 - Physics', date: '2024-08-27', startTime: '02:00 PM', endTime: '05:00 PM' },
        { subject: 'Class 8 - Chemistry', date: '2024-08-28', startTime: '03:00 PM', endTime: '06:00 PM' },
        { subject: 'Class 9 - Mathematics', date: '2024-08-29', startTime: '09:00 AM', endTime: '12:00 PM' },
        { subject: 'Class 9 - English', date: '2024-08-30', startTime: '10:00 AM', endTime: '01:00 PM' },
        { subject: 'Class 10 - Science', date: '2024-08-31', startTime: '09:30 AM', endTime: '12:30 PM' },
        { subject: 'Class 10 - History', date: '2024-09-01', startTime: '11:00 AM', endTime: '02:00 PM' },
        { subject: 'Class 10 - Geography', date: '2024-09-02', startTime: '01:00 PM', endTime: '04:00 PM' },
        { subject: 'Class 10 - Physics', date: '2024-09-03', startTime: '02:00 PM', endTime: '05:00 PM' },
    ];

    return (
        <section className={styles.examSchedulePage}>
            <div className={styles.examScheduleContainer}>
                <h2 className={styles.examScheduleTitle}>Exam Schedule</h2>

                <div className={styles.examScheduleList}>
                    {schedules.map((item) => (
                        <article key={`${item.subject}-${item.date}`} className={styles.examCard}>
                            <p className={styles.examSubject}>{item.subject}</p>
                            <p className={styles.examDate}>Date: {item.date}</p>
                            <p className={styles.examTime}>
                                Start Time: {item.startTime} | End Time: {item.endTime}
                            </p>
                            <button type="button" className={styles.examCardBtn}>View Details</button>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
