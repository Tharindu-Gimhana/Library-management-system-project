import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './component/ProtectedRoute';

import Category from './component/book maintain/components/Catagory';
import Forms from './component/book maintain/components/Forms';
import Circulationfull from './component/circulation/Circulationfull';
import Login from './component/Login/Login';
import Register from './component/Login/register';
import Reports from './component/report/report';
import StaffDashboard from './component/Staffpanel/Staffpanel';
import About from './search/about';
import Advancesearch from './search/AdvSearch';
import AdvSearchContent from './search/AdvSearchContent';



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute element={<StaffDashboard />} allowedRoles={["staff"]} />} />
        <Route path="/circulation" element={<ProtectedRoute element={<Circulationfull />} allowedRoles={["staff"]} />} />
        <Route path="/Report" element={<ProtectedRoute element={<Reports />} allowedRoles={["staff"]} />} />
        <Route path="/catagory" element={<ProtectedRoute element={<Category />} allowedRoles={["staff"]} />} />
        <Route path="/bookreg" element={<ProtectedRoute element={<Forms />} allowedRoles={["staff"]} />} />
        <Route path="/AdvSearchContent" element={<ProtectedRoute element={<AdvSearchContent/>} allowedRoles={["staff"]} />} />
        
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
