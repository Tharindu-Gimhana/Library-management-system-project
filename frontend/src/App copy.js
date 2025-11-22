

import Category from './component/book maintain/components/Catagory';
import Forms from './component/book maintain/components/Forms';
import Circulation from './component/circulation/Circulation';
import Circulationfull from './component/circulation/Circulationfull';

import Login from './component/Login/Login';
import Register from './component/Login/register';
import Reports from './component/report/report';
import StaffDashboard from './component/Staffpanel/Staffpanel';
import { BrowserRouter, Route, Routes } from 'react-router-dom';


function App() {
  return (
  <div>
    <BrowserRouter>
    <div className="App">
    <Routes>
    <Route path='/' element={<StaffDashboard/>}/>
    <Route path='/circulation' element={<Circulationfull/>}/>
    <Route path='/Report' element={<Reports/>}/>
    <Route path='/login' element={<Login/>}/>
    <Route path='/register' element={<Register/>}/>
    <Route path='/catagory' element={<Category/>}/>
    <Route path='/bookreg' element={<Forms/>}/>



    
    </Routes>
   
    </div>
    </BrowserRouter>
  </div>

    
  );
}

export default App;
