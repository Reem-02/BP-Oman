import { Outlet, useNavigate, useLocation } from "react-router-dom";
import logo from "../images/logo.png";
import { getCurrentUser, logoutUser } from "../utils/auth";
import { useState, useEffect, useRef } from "react";
import {getNotifications, markAllNotificationsRead} from "../utils/notifications";
import NotificationToast from "../components/NotificationToast";
import Tooltip from "../components/Tooltip";
import {
  Home,
  Upload,
  FolderOpen,
  Folder,
  BarChart3,
  Users,
  BookOpen,
  Brain,
  Building2,
  Settings,
  Bell,
  User,
  ClipboardClock,
  Shield,
  CircleHelp,
  ScrollText,
  BrainCircuit 
} from "lucide-react";

export default function AppLayout() {

const navigate = useNavigate();
const location = useLocation();

const user = getCurrentUser();

const isActive = (path) =>
location.pathname === path;


/*  STATES  */
const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
const [motionOff, setMotionOff] = useState(localStorage.getItem("motionOff") === "true");
const [themeAnimating, setThemeAnimating] = useState(false);
const [bellAnimating, setBellAnimating] = useState(false);
const lastSoundId = useRef(null);
const [showMenu,setShowMenu] = useState(false);
const [showNotifications,setShowNotifications] =useState(false);
const [searchTerm, setSearchTerm] = useState("");
const [notifications,setNotifications] =useState([]);
const notificationRef = useRef(null);
const profileRef = useRef(null);
const [toast,setToast] = useState(null);
const [lastToastId,setLastToastId] = useState(null);
const toggleTheme = () => {
  const newTheme = theme === "light" ? "dark" : "light";

  setThemeAnimating(true);
  setTheme(newTheme);
  localStorage.setItem("theme", newTheme);

  setTimeout(() => {
    setThemeAnimating(false);
  }, 500);
};
useEffect(() => {
  document.body.className = theme === "dark" ? "dark" : "";
}, [theme]);

const toggleMotion = () => {
  const next = !motionOff;
  setMotionOff(next);
  localStorage.setItem("motionOff", String(next));
};

const playNotificationSound = (severity = "info") => {
  if (motionOff) return;

  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) return;

  const ctx = new AudioContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  const toneMap = {
    success: 520,
    info: 440,
    warning: 660,
    critical: 260,
  };

  oscillator.frequency.value = toneMap[severity] || 440;
  oscillator.type = severity === "critical" ? "triangle" : "sine";

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  const savedVolume = Number(localStorage.getItem("notificationVolume") || 40) / 100;

  gain.gain.exponentialRampToValueAtTime(
    0.08 * savedVolume,
    ctx.currentTime + 0.02
  );

  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.24);
};

useEffect(() => {
  document.body.classList.remove("light", "dark");
  document.body.classList.add(theme);

  if (motionOff) {
    document.body.classList.add("no-motion");
  } else {
    document.body.classList.remove("no-motion");
  }
}, [theme, motionOff]);

/* close lists */ 
useEffect(() => {

const handleClickOutside = (event) => {

if(
notificationRef.current &&
!notificationRef.current.contains(event.target)
){
setShowNotifications(false);
}

if(
profileRef.current &&
!profileRef.current.contains(event.target)
){
setShowMenu(false);}

};

document.addEventListener(
"mousedown",
handleClickOutside
);

return () => {

document.removeEventListener(
"mousedown",
handleClickOutside
);

};

},[]);

/* Automatic Processing Function */

useEffect(() => {
  const checkScheduledProjects = () => {
    const projects =
      JSON.parse(localStorage.getItem("historyProjects")) || [];

    let changed = false;

    const updatedProjects = projects.map((project) => {
      if (
        project.recordType === "scheduled" &&
        project.scheduledFor &&
        new Date(project.scheduledFor) <= new Date()
      ) {
        changed = true;

        const notification = {
          id: Date.now() + Math.random(),
          title: "Project Completed",
          text: `AI analysis for "${project.projectTitle}" completed successfully`,
          projectId: project.id,
          action: "completed",
          severity: "success",
          read: false,
          hiddenFromDropdown: false,
          date: new Date().toLocaleDateString(),
          time: new Date().toLocaleTimeString(),
          engineer: project.engineer,
        };

        const oldNotifications =
          JSON.parse(localStorage.getItem("notifications")) || [];

        localStorage.setItem(
          "notifications",
          JSON.stringify([notification, ...oldNotifications])
        );

        return {
          ...project,
          recordType: "processed",
          status: "Completed",
          decision: "Drill",
          aiStatus: "Stable",
          processingTime: "1 minute",
          processedAt: new Date().toISOString(),
        };
      }

      return project;
    });

    if (changed) {
      localStorage.setItem(
        "historyProjects",
        JSON.stringify(updatedProjects)
      );

      window.dispatchEvent(new Event("historyUpdated"));
      window.dispatchEvent(new Event("notificationsUpdated"));
    }
  };

  checkScheduledProjects();

  const interval = setInterval(checkScheduledProjects, 30000);

  return () => clearInterval(interval);
}, []);

/*  LOAD NOTIFICATIONS  */

useEffect(() => {

const loadNotifications = () => {
setNotifications(getNotifications());
};

loadNotifications();

window.addEventListener(
"notificationsUpdated",
loadNotifications
);

return () => {
window.removeEventListener(
"notificationsUpdated",
loadNotifications
);
};

}, []);

useEffect(() => {

if(!user) return;

const interval = setInterval(() => {

const notifications = getNotifications();
setNotifications(notifications);

if(notifications.length > 0){

const newest = notifications[0];

if(
newest.id !== lastToastId
){

setToast(newest);
setLastToastId(newest.id);

if (lastSoundId.current !== newest.id) {
  playNotificationSound(newest.severity);
  lastSoundId.current = newest.id;

  setBellAnimating(true);
  setTimeout(() => setBellAnimating(false), 900);
}

setTimeout(() => {

setToast(null);

},5000);

}

}

},1000);

return () =>
clearInterval(interval);

}, [toast, user, lastToastId, motionOff]);


const getNotificationColor = (severity) => {
  if (severity === "success") return "#123b28";   
  if (severity === "warning") return "#4b3a08";   
  if (severity === "critical") return "#4a1616"; 
  return "#1d2f47";                               
};
const getNotificationBorder = (severity) => {
  if (severity === "success") return "#39d98a";
  if (severity === "warning") return "#f5c542";
  if (severity === "critical") return "#ff6b6b";
  return "#63a4ff";
};

const openNotificationAction = (note) => {
  console.log("BELL CLICK", note);

  localStorage.setItem("notificationProjectId", note.projectId);
  localStorage.setItem("notificationAction", note.action);

  setShowNotifications(false);

  navigate("/history", {
    state: { refresh: Date.now() },
  });
};

const NavItem = ({ icon, label, path }) => (
  <div
    onClick={() => navigate(path)}
    style={isActive(path) ? styles.sideActiveItem : styles.sideItem}
  >
    <span style={styles.sideIcon}>
      {icon}
    </span>

    <span className="nav-label" style={styles.sideLabel}>
      {label}
    </span>
  </div>
);


return (
  <div
  className="app-shell"
    style={{
      ...styles.container,
      background: "var(--bg)",
      color: "var(--text)"
    }}
  >
    {/* SIDE NAV */}
    <aside
      style={{
        ...styles.sideNav,
        background: "var(--glass)",
      }}
    >
      
      <a
        href="https://www.bp.com/en/global/corporate/what-we-do/bp-worldwide/bp-in-oman.html"
        target="_blank"
        rel="noreferrer"
      >
        <img src={logo} alt="BP" style={styles.sideLogo} />
      </a>

      <div style={styles.navItems}>
        {!user && (
          <>
            <NavItem icon={<Home size={20} />} label="Home" path="/" />
            <NavItem icon={<Brain size={20} />}label="AI Model" path="/AIModel" />
            <NavItem icon={<Building2 size={20} />} label="BP Oman" path="/BPOman" />
          </>
          
        )}

        {user?.role === "engineer" && (
          <>
            <NavItem icon={<Home size={20} />} label="Home" path="/home" />
            <NavItem icon={<Upload size={20} />}label="Upload" path="/upload" />
            <NavItem icon={<ClipboardClock size={20} />} label="History"path="/history"/>     
            <NavItem icon={<Folder size={20} />} label="Categories" path="/categories" />
            <NavItem icon={<BarChart3 size={20} />} label="Reports" path="/reports" />
            <NavItem icon={<BookOpen size={20} />} label="Guidelines" path="/guidelines" />
            <NavItem icon={<Brain size={20} />} label="AI Model" path="/AIModel" />
            <NavItem icon={<Building2 size={20} />}label="BP Oman" path="/BPOman" />  
          </>
        )}
      

        {user?.role === "admin" && (
          <>
            <NavItem icon={<Shield size={20} />} label="Admin" path="/admin" />
            <NavItem icon={<Home size={20} />} label="Home" path="/home" />
            <NavItem icon={<Upload size={20} />} label="Upload" path="/upload" />
            <NavItem icon={<ClipboardClock size={20} />} label="History" path="/history" />
            <NavItem icon={<Folder size={20} />} label="Categories" path="/categories" />
            <NavItem icon={<BarChart3 size={20} />} label="Reports" path="/reports" />
            <NavItem icon={<Users size={20} />} label="Users" path="/users" />
            <NavItem icon={<BookOpen size={20} />} label="Guidelines" path="/guidelines" />
            <NavItem icon={<Brain size={20} />} label="AI Model" path="/AIModel" />
            <NavItem icon={<Building2 size={20} />} label="BP Oman" path="/BPOman" />
          </>
        )}

        <div style={styles.bottomNavGroup}>
        
          <NavItem icon={<Settings size={20} />} label="Settings" path="/settings" />
          <NavItem icon={<CircleHelp size={20} />} label="Help" path="/help" />
          <NavItem icon={<ScrollText size={20} />} label="Rules" path="/rules" />
        </div>
      </div>

    </aside>

    {/* MAIN AREA */}
    <div style={styles.mainShell}>
      <header
        style={{
          ...styles.newHeader,
          background: "var(--glass)",
        }}
      >
        <div style={styles.headerLeft}> 

          <Tooltip text="Change the Theme" position="right" style={{ justifySelf: "start"}} >

        <button
            className={themeAnimating ? "theme-spin icon-glass" : "icon-glass"}
            style={styles.themeBtn}
            onClick={toggleTheme}
          >
          {theme === "light" ? "☼" : "☾"}
        </button>
        </Tooltip>

        <Tooltip text="Animation Controller">
        <button
          style={{
            ...styles.motionBtn,
            marginLeft: "10px",
          }}
          onClick={toggleMotion}
          title={motionOff ? "Enable animations" : "Stop animations"}
        >
          {motionOff ? "▶" : "⏸"}
        </button>
        </Tooltip>

          </div>

       <Tooltip text="Account">
        <div style={styles.profileCenter} ref={profileRef}>
          
          <div style={styles.profileCircle}><User size={22} /></div>
          <div style={styles.profileName}>{user ? user.name : ""}</div>
          <div style={styles.profileRole}>{user?.role || ""}</div>

          <div onClick={() => setShowMenu(!showMenu)} style={styles.profileClick}></div>

          {showMenu && (
            <div style={styles.dropdown}>
              
              {user ? (
              
                <div
                  style={styles.dropdownItem}
                  onClick={() => {
                    logoutUser();
                    navigate("/");
                    window.location.reload();
                  }}
                >
                  Logout
                  
                </div>
                
              ) : (
                <div
                  style={styles.dropdownItem}
                  onClick={() => navigate("/login")}
                >
                  Login
                </div>
              )}
            </div>
           
          )}
        </div>
          </Tooltip>

          <div style={styles.headerRight}>

        {user && (
          <div style={styles.notificationWrap} ref={notificationRef}>
          <Tooltip text=" Notification list" position="left">
            <button
              className={bellAnimating ? "bell-ring icon-glass" : "icon-glass"}
              style={styles.bellBtn}
              onClick={() => {
                const newState = !showNotifications;
                setShowNotifications(newState);

                if (newState) {
                  markAllNotificationsRead();
                  setNotifications(getNotifications());
                }
              }}
            >
              <Bell size={18} />
            </button>
            </Tooltip>
            {notifications.filter(n => !n.read && !n.hiddenFromDropdown).length > 0 && (
              <div style={styles.badge}>
                {notifications.filter(n => !n.read && !n.hiddenFromDropdown).length}
              </div>
            )}

            {showNotifications && (
              <div style={styles.notificationBox}>
                <div style={styles.notificationTop}>
                  <h4>Notifications</h4>

                  <button
                    style={styles.clearAllBtn}
                    onClick={(e) => {
                      e.stopPropagation();

                      const allNotifications = getNotifications();

                      const updated = allNotifications.map(note => ({
                        ...note,
                        hiddenFromDropdown: true
                      }));

                      localStorage.setItem("notifications", JSON.stringify(updated));
                      setNotifications([]);
                      window.dispatchEvent(new Event("notificationsUpdated"));
                    }}
                  >
                    Clear All
                  </button>
                </div>

                {notifications.filter(note => !note.hiddenFromDropdown).length === 0 ? (
                  <p>No notifications</p>
                ) : (
                  notifications
                    .filter(note => !note.hiddenFromDropdown)
                    .map(note => (
                      <div
                        key={note.id}
                        onClick={() => openNotificationAction(note)}
                        style={{
                          ...styles.notificationItem,
                          background: getNotificationColor(note.severity),
                          borderLeft: `5px solid ${getNotificationBorder(note.severity)}`
                        }}
                      >
                        <p
                              style={{
                                color: "#fff",
                                margin: 0,
                                fontWeight: 600,
                                lineHeight: "1.4"
                              }}
                            >
                              {note.text}
                            </p>

                            <small
                              style={{
                                color: "rgba(255,255,255,.75)"
                              }}
                            >
                              {note.time}
                            </small>
                        <small>{note.time}</small>
                      </div>
                    ))
                )}
              </div>
            )}
          </div>
        )}
        </div>
      </header>

      <main style={styles.content}>
        <Outlet />
      </main>
    </div>

    <NotificationToast
      notification={toast}
      onClose={() => {
        setToast(null);
        setLastToastId(toast?.id);
      }}
      onOpenAction={openNotificationAction}
    />
  </div>
);
}

const bpGreen="#0B5D3B";

const styles={


notificationBox: {
  position: "absolute",
  top: "55px",
  right: "0",
  width: "360px",
  maxHeight: "520px",
  overflowY: "auto",
  background: "var(--glass-strong)",
  backdropFilter: "blur(18px) saturate(145%)",
  WebkitBackdropFilter: "blur(18px) saturate(145%)",
  border: "1px solid var(--glass-border)",
  borderRadius: "20px",
  padding: "20px",
  boxShadow: "var(--shadow)",
  zIndex: 1000,
  color: "var(--text)",
},

notificationItem: {
  padding: "14px 16px",
  marginBottom: "10px",
  borderRadius: "12px",
  cursor: "pointer",
  color: "#ffffff",
  transition: "all .2s ease",
},

badge:{
  position:"absolute",
  top:"-6px",
  right:"-6px",
  background:"red",
  color:"white",
  borderRadius:"50%",
  width:"20px",
  height:"20px",
  fontSize:"12px",
  display:"flex",
  alignItems:"center",
  justifyContent:"center"
},



container: {
  minHeight: "100vh",
  background: "var(--bg)",
  fontFamily: "Arial, sans-serif",
  color: "var(--text)",
},

profileWrap:{
  position:"relative",
},

dropdown:{
  position:"absolute",
  top:"52px",
  right:0,
  background:"white",
  border:"1px solid #ddd",
  borderRadius:"10px",
  boxShadow:"0 5px 15px rgba(0,0,0,0.08)",
  minWidth:"150px",
  overflow:"hidden",
  zIndex:999
},

dropdownItem:{
  padding:"10px 10px",
  cursor:"pointer",
  fontSize:"20px",
  color:"black",
},
/* header */

header:{
  height:"74px",
  display:"flex",
  alignItems:"center",
  justifyContent:"space-between",
  padding:"0 50px",
  borderBottom:"1px solid #d8ddd8",
  background:"#ffffff",
  position:"sticky",
  top:0,
  zIndex:100
},

logo:{
  height:"42px"
},

headerRight:{
  display:"flex",
  alignItems:"center",
  gap:"18px"
},

iconButton:{
  background:"white",
  border:"1px solid #d3d3d3",
  width:"42px",
  height:"42px",
  borderRadius:"50%",
  cursor:"pointer",
  fontSize:"18px"
},

profile:{
  display:"flex",
  alignItems:"center",
  gap:"8px",
  fontWeight:600
},



/* nav */

navbar:{
  height:"68px",
  display:"flex",
  alignItems:"center",
  justifyContent:"space-between",
  padding:"0 60px",
  background:"#f8faf8",
  borderBottom:"1px solid #d8ddd8"
},

navLinks:{
  display:"flex",
  gap:"50px"
},

link:{
  cursor:"pointer",
  opacity:.65,
  fontSize:"17px"
},

activeLink:{
  cursor:"pointer",
  fontWeight:"700",
  paddingBottom:"6px",
  borderBottom:"3px solid #d49b00"
},

searchWrap:{
  display:"flex",
  alignItems:"center",
  gap:"8px"
},

search:{
  width:"200px",
  padding:"12px 16px",
  borderRadius:"10px",
  border:"1px solid #c9cfc9",
  background:"white"
},

searchBtn:{
  background:bpGreen,
  color:"white",
  border:"none",
  padding:"0px 10px",
  borderRadius:"8px",
  cursor:"pointer",
  fontSize:"35px"
},

searchContainer:{
  position:"relative",
  display:"flex",
  alignItems:"center"
},

clearBtn:{
  position:"absolute",
  right:"14px",
  background:"transparent",
  border:"none",
  fontSize:"14px",
  cursor:"pointer",
  color:"#777",
  fontWeight:"700"
},

content:{
  padding:"40px 60px"
},

sideNav: {
  position: "fixed",
  top: 0,
  left: 0,
  width: "78px",
  height: "100vh",
  padding: "22px 12px",
  background: "var(--glass)",
  backdropFilter: "blur(18px) saturate(145%)",
  WebkitBackdropFilter: "blur(18px) saturate(145%)",
  borderRight: "1px solid var(--glass-border)",
  boxShadow: "var(--shadow)",
  zIndex: 200,
  overflow: "hidden",
  transition: "width .25s ease",
},

sideLogo: {
  width: "100%",
  display: "block",
  margin: "0 auto 35px",
},

navItems: {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  height: "calc(100vh - 170px)",
},

sideItem: {
  height: "46px",
  display: "flex",
  alignItems: "center",
  gap: "15px",
  padding: "0 14px",
  borderRadius: "14px",
  cursor: "pointer",
  color: "var(--title)",
  whiteSpace: "nowrap",
},

sideActiveItem: {
  height: "46px",
  display: "flex",
  alignItems: "center",
  gap: "15px",
  padding: "0 14px",
  borderRadius: "14px",
  cursor: "pointer",
  background: "#0B5D3B",
  color: "white",
  whiteSpace: "nowrap",
},

sideIcon: {
  fontSize: "22px",
  minWidth: "24px",
},

sideLabel: {
  opacity: 0,
  width: 0,
  overflow: "hidden",
  whiteSpace: "nowrap",
  fontWeight: "700",
  transition: "all .25s ease",
},

mainShell: {
  marginLeft: "78px",
  minHeight: "100vh",
},

newHeader: {
  height: "95px",
  display: "grid",
  gridTemplateColumns: "1fr auto 1fr",
  alignItems: "center",
  padding: "0 35px",
  background: "var(--glass-strong)",
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
  borderBottom: "1px solid var(--border)",
  boxShadow: "var(--shadow)",
  position: "sticky",
  top: 0,
  zIndex: 100,

},

headerLeft: {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  justifySelf: "start",
},

headerRight: {
  position: "relative",
  justifySelf: "end",
},

profileBox: {
  textAlign: "center",
  justifySelf: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  lineHeight: "1.2",
},

avatar: {
  width: "38px",
  height: "38px",
  borderRadius: "50%",
  background: "var(--glass-strong)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: "5px",
},

themeBtn: {
  justifySelf: "start",
  width: "44px",
  height: "44px",
  borderRadius: "50%",
  border: "1px solid var(--glass-border)",
  background: "var(--glass-strong)",
  color: "var(--text)",
  cursor: "pointer",
  fontSize: "20px",
  boxShadow: "var(--shadow)",
},

motionBtn: {
  width: "38px",
  height: "38px",
  borderRadius: "50%",
  border: "1px solid var(--glass-border)",
  background: "var(--glass-strong)",
  color: "var(--text)",
  cursor: "pointer",
  fontSize: "14px",
  boxShadow: "var(--shadow)",
},

profileCenter: {
  position: "relative",
  textAlign: "center",
  cursor: "pointer",
},

profileCircle: {
  width: "44px",
  height: "44px",
  borderRadius: "50%",
  background: "var(--green-light)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto 5px",
},

profileName: {
  fontWeight: "800",
},

profileRole: {
  fontSize: "12px",
  color: "#0B5D3B",
  textTransform: "capitalize",
},

profileClick: {
  position: "absolute",
  inset: 0,
},

notificationWrap: {
  justifySelf: "end",
  position: "relative",
},

bellBtn: {
  width: "44px",
  height: "44px",
  borderRadius: "50%",
  border: "1px solid var(--glass-border)",
  background: "var(--glass-strong)",
  color: "var(--text)",
  cursor: "pointer",
  boxShadow: "var(--shadow)",
},

content: {
  padding: "45px 55px",
  background: "var(--page-bg)",
  color: "var(--text)",
  minHeight: "calc(100vh - 95px)",
},

notificationTop: {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "15px",
},

clearAllBtn: {
  background: "#0B5D3B",
  color: "#fff",
  border: "none",
  borderRadius: "10px",
  padding: "8px 14px",
  fontWeight: "700",
  cursor: "pointer",
  transition: ".2s",
},

bottomNavGroup: {
  marginTop: "auto",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  paddingBottom: "22px",
},
};