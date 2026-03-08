import './App.css'
import { Routes, Route } from 'react-router-dom'
import Login from './components/Login'
import Signup from './components/Signup'
import StudentList from './components/StudentList'

function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/student-list/*" element={<StudentList />} />
      </Routes>
    </>
  )
}

export default App
