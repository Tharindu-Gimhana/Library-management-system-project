import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent } from "../ui/card";
import { Link, useNavigate} from "react-router-dom";
import Tab2 from "../book maintain/components/Tab2";
import IconLabelButtons from "../../search/Firsthomebutton";



export default function StaffDashboard() {
  const [dateTime, setDateTime] = useState(new Date());
  const [totalBooks, setTotalBooks] = useState(0);
  const [totalMembers, setTotalMembers] = useState(0);
  const [totalCategories, setTotalCategories] = useState(0);

    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("user"); // Remove user data
        navigate("/login"); // Redirect to login page
    };


  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(new Date());
    }, 1000);
    
    const fetchStats = async () => {
      try {
        const booksResponse = await axios.get('http://localhost:8081/api/stats/total-books');
        const membersResponse = await axios.get('http://localhost:8081/api/stats/total-members');
        const categoriesResponse = await axios.get('http://localhost:8081/api/stats/total-categories');
    
        setTotalBooks(booksResponse.data);
        setTotalMembers(membersResponse.data);
        setTotalCategories(categoriesResponse.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    

    fetchStats();

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white p-5 shadow-lg flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold mb-4">Library Staff Panel</h2>
          <ul>
            <li className="py-2 px-4 bg-blue-500 text-white rounded mb-2">Dashboard</li>
            <Link to="/catagory"><li className="py-2 px-4 hover:bg-gray-200 rounded cursor-pointer"> Manage catagory</li></Link>
            <Link to="/bookreg"><li className="py-2 px-4 hover:bg-gray-200 rounded cursor-pointer"> Manage book</li></Link>
            <Link to="/Circulation"><li className="py-2 px-4 hover:bg-gray-200 rounded cursor-pointer"> Circulation</li></Link>
           <Link to="/Report"><li className="py-2 px-4 hover:bg-gray-200 rounded cursor-pointer"> Report</li></Link>
           <li className="py-2 px-4 hover:bg-gray-200 rounded cursor-pointer"  onClick={handleLogout}>
                    Logout
                </li>
          </ul>
        </div>
        <div className="mt-6 text-center">
          <p className="text-sm font-bold">{dateTime.toLocaleString()}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
        <IconLabelButtons/>
      </div>

        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <h2 className="text-lg font-semibold">Total Books</h2>
              <p className="text-2xl font-bold">{totalBooks}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <h2 className="text-lg font-semibold">Total Members</h2>
              <p className="text-2xl font-bold">{totalMembers}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <h2 className="text-lg font-semibold">Total Categories</h2>
              <p className="text-2xl font-bold">{totalCategories}</p>
            </CardContent>
          </Card>
        </div>
        <br/>
        <Tab2/>
      </div>
    </div>
  );
}
