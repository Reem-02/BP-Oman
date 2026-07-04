import {Routes, Route } from "react-router-dom";
import { getCurrentUser } from "./utils/auth";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import History from "./pages/History";
import ForecastDetails from "./pages/ForecastDetails";
import FilePreview from "./components/FilePreview";
import AdminDashboard from "./pages/AdminDashboard";
import AppLayout from "./components/AppLayout";
import AIResults from "./components/AIResults";
import AdminNotifications from "./pages/AdminNotifications";
import Users from "./pages/Users";
import Categories from "./pages/Categories";
import Guidelines from "./pages/Guidelines";
import Reports from "./pages/Reports";
import AIModel from "./pages/AIModel";
import BPOman from "./pages/BPOman";
import Settings from "./pages/Settings";
import Help from "./pages/Help";
import Rules from "./pages/Rules";
import ForecastCard from "./components/ForecastCard";

export default function App() {
  
  return (
    
    <Routes>

      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/history" element={<History />} />
        <Route path="/details" element={<ForecastDetails />} />
        <Route path="/file-preview/:id" element={<FilePreview />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/AIResults" element={<AIResults />} />
        <Route path="/admin/notifications"element={<AdminNotifications />} />
        <Route path="/users"element={<Users />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/guidelines" element={<Guidelines />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/AIModel" element={<AIModel />} />
        <Route path="/BPOman" element={<BPOman />} />
        <Route path="/Settings" element={<Settings />} />
        <Route path="/Help" element={<Help />} />
        <Route path="/Rules" element={<Rules />} />
        <Route path="/forecast/:id" element={<ForecastCard />} />

      </Route>

    </Routes>
    
  );
}