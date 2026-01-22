import { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import LoginPage from './LoginPage';
import './App.css';

// --- INTERFACES ---
interface Employee { id: number; firstName: string; lastName: string; email: string; department: string; }
interface Asset { id: number; name: string; serialNumber: string; status: string; purchaseDate: string; category: string; price: number; assignedTo?: Employee; }

function App() {
  // --- AUTH STATE ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState('');

  // --- APP STATE ---
  const [currentView, setCurrentView] = useState<'dashboard' | 'inventory' | 'employees' | 'reports'>('dashboard');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Modals & Forms
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const [itemToDelete, setItemToDelete] = useState<{ id: number, type: 'ASSET' | 'EMPLOYEE' } | null>(null);
  const [editingAssetId, setEditingAssetId] = useState<number | null>(null);
  const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(null);
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");

  const [assetForm, setAssetForm] = useState({ name: '', serialNumber: '', purchaseDate: '', category: 'LAPTOP', price: 0 });
  const [employeeForm, setEmployeeForm] = useState({ firstName: '', lastName: '', email: '', department: '' });

  // --- INIT ---
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('authUser');
    if (token && user) {
      setIsAuthenticated(true);
      setCurrentUser(user);
      axios.defaults.headers.common['Authorization'] = token;
      fetchData();
    }
  }, []);

  const handleLogin = (username: string, token: string) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('authUser', username);
    axios.defaults.headers.common['Authorization'] = token;
    setIsAuthenticated(true);
    setCurrentUser(username);
    fetchData();
    toast.success(`Welcome back, ${username}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    delete axios.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    setAssets([]); setEmployees([]);
    toast.info("Logged out.");
  };

  const fetchData = async () => {
    try {
      const [assetsRes, employeesRes] = await Promise.all([
        axios.get('http://localhost:8080/api/assets'),
        axios.get('http://localhost:8080/api/employees')
      ]);
      setAssets(assetsRes.data || []);
      setEmployees(employeesRes.data || []);
    } catch (error) {
       if (axios.isAxiosError(error) && error.response?.status === 401) {
        handleLogout(); toast.error("Session expired.");
      } else { toast.error("Connection error."); }
    }
  };

  // --- HELPERS ---
  const getCategoryIcon = (category: string) => {
    const cat = category ? category.toUpperCase() : 'UNKNOWN';
    switch (cat) { case 'LAPTOP': return '💻'; case 'PHONE': return '📱'; case 'MONITOR': return '🖥️'; case 'HEADPHONES': return '🎧'; case 'ACCESSORY': return '🖱️'; default: return '📦'; }
  };
  const formatCurrency = (val: number) => val ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val) : '$0.00';

  // --- EXPORT TO CSV FUNCTION (NEW) ---
  const exportToCSV = (data: any[], fileName: string) => {
    if (!data || data.length === 0) { toast.warning("No data to export!"); return; }
    
    // Prepare Headers
    const headers = Object.keys(data[0]).join(",");
    
    // Prepare Rows
    const csvContent = data.map(row => {
      return Object.values(row).map(value => {
        if (typeof value === 'object' && value !== null) {
           // Handle Employee object inside Asset
           // @ts-ignore
           return `"${value.firstName} ${value.lastName}"`; 
        }
        return `"${value}"`;
      }).join(",");
    }).join("\n");

    // Download Logic
    const blob = new Blob([headers + "\n" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${fileName}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Export successful!");
  };

  // --- FILTERING ---
  const filteredAssets = assets.filter(a => (a.name?.toLowerCase().includes(searchTerm.toLowerCase()) || a.serialNumber?.toLowerCase().includes(searchTerm.toLowerCase()) || a.category?.toLowerCase().includes(searchTerm.toLowerCase())));
  const filteredEmployees = employees.filter(e => (e.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) || e.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) || e.department?.toLowerCase().includes(searchTerm.toLowerCase())));

  // --- ACTIONS ---
  // (Modals logic same as before)
  const openAddAssetModal = () => { setEditingAssetId(null); setAssetForm({ name: '', serialNumber: '', purchaseDate: '', category: 'LAPTOP', price: 0 }); setIsAssetModalOpen(true); };
  const openEditAssetModal = (a: Asset) => { setEditingAssetId(a.id); setAssetForm({ name: a.name, serialNumber: a.serialNumber, purchaseDate: a.purchaseDate, category: a.category||'LAPTOP', price: a.price||0 }); setIsAssetModalOpen(true); };
  const handleSaveAsset = async () => { try { editingAssetId ? await axios.put(`http://localhost:8080/api/assets/${editingAssetId}`, assetForm) : await axios.post('http://localhost:8080/api/assets', assetForm); toast.success("Saved!"); fetchData(); setIsAssetModalOpen(false); } catch { toast.error("Error."); } };
  
  const openAddEmployeeModal = () => { setEditingEmployeeId(null); setEmployeeForm({ firstName: '', lastName: '', email: '', department: '' }); setIsEmployeeModalOpen(true); };
  const openEditEmployeeModal = (e: Employee) => { setEditingEmployeeId(e.id); setEmployeeForm({ ...e }); setIsEmployeeModalOpen(true); };
  const handleSaveEmployee = async () => { try { editingEmployeeId ? await axios.put(`http://localhost:8080/api/employees/${editingEmployeeId}`, employeeForm) : await axios.post('http://localhost:8080/api/employees', employeeForm); toast.success("Saved!"); fetchData(); setIsEmployeeModalOpen(false); } catch { toast.error("Error."); } };

  const handleAssignAsset = async () => { try { await axios.put(`http://localhost:8080/api/assets/${selectedAssetId}/assign/${selectedEmployeeId}`); fetchData(); setIsAssignModalOpen(false); toast.success("Assigned!"); } catch { toast.error("Error."); } };
  const confirmDelete = (id: number, type: 'ASSET'|'EMPLOYEE') => { setItemToDelete({ id, type }); setIsDeleteModalOpen(true); };
  const executeDelete = async () => { if (!itemToDelete) return; try { itemToDelete.type==='ASSET' ? await axios.delete(`http://localhost:8080/api/assets/${itemToDelete.id}`) : await axios.delete(`http://localhost:8080/api/employees/${itemToDelete.id}`); toast.success("Deleted!"); fetchData(); } catch { toast.error("Error."); } finally { setIsDeleteModalOpen(false); } };

  // --- RENDER VIEWS ---
  const renderDashboard = () => {
    const avail = assets.filter(a => a.status === 'AVAILABLE').length; const assign = assets.filter(a => a.status === 'ASSIGNED').length;
    return (
      <div className="dashboard-container">
        <div className="stats-grid">
          <div className="stat-card"><h3>Total Assets</h3><p className="stat-number">{assets.length}</p></div>
          <div className="stat-card" style={{borderLeft:'5px solid #27ae60'}}><h3>Available</h3><p className="stat-number">{avail}</p></div>
          <div className="stat-card" style={{borderLeft:'5px solid #f1c40f'}}><h3>Assigned</h3><p className="stat-number">{assign}</p></div>
        </div>
        <div className="chart-section"><h3>Distribution</h3><div style={{width:'100%',height:'300px'}}><ResponsiveContainer><PieChart><Pie data={[{name:'Available',value:avail,color:'#27ae60'},{name:'Assigned',value:assign,color:'#f1c40f'}]} cx="50%" cy="50%" innerRadius={80} outerRadius={120} dataKey="value">{[0,1].map((e,i)=><Cell key={i} fill={i===0?'#27ae60':'#f1c40f'}/ >)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div></div>
      </div>
    );
  };

  const renderReports = () => {
    if(!assets) return <div>Loading...</div>;
    const totalVal = assets.reduce((sum, a) => sum + (a.price || 0), 0);
    const catCounts: Record<string, number> = {}; assets.forEach(a => { const c = a.category ? String(a.category) : 'Unknown'; catCounts[c] = (catCounts[c] || 0) + 1; });
    
    return (
      <div className="dashboard-container">
        <h1>Financial Reports</h1>
        <div className="stats-grid">
          <div className="stat-card" style={{borderLeft:'5px solid #8e44ad'}}><h3>Total Value</h3><p className="stat-number" style={{color:'#8e44ad'}}>{formatCurrency(totalVal)}</p></div>
          <div className="stat-card" style={{borderLeft:'5px solid #2980b9'}}><h3>Total Items</h3><p className="stat-number" style={{color:'#2980b9'}}>{assets.length}</p></div>
        </div>
        <div style={{height:'400px', marginTop:'20px', background:'white', padding:'20px', borderRadius:'16px'}}>
           <h3>Inventory by Category</h3>
           <ResponsiveContainer><BarChart data={Object.keys(catCounts).map(k => ({name: k, count: catCounts[k]}))}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="count" fill="#3498db" barSize={50} radius={[10,10,0,0]}/></BarChart></ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderInventory = () => (
    <>
      <div className="header-actions">
        <h1>Asset Inventory</h1>
        <div style={{display:'flex',gap:'15px'}}>
          <input type="text" placeholder="🔍 Search..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} style={{padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',width:'200px'}}/>
          {/* NEW EXPORT BUTTON */}
          <button className="btn-primary" style={{backgroundColor: '#10b981'}} onClick={() => exportToCSV(assets, 'inventory_export')}>📥 CSV</button>
          <button className="btn-primary" onClick={openAddAssetModal}>+ Add</button>
        </div>
      </div>
      <div className="table-container"><table><thead><tr><th>Type</th><th>Name</th><th>Price</th><th>Serial</th><th>Status</th><th>User</th><th>Actions</th></tr></thead><tbody>{filteredAssets.map(a=>(<tr key={a.id}><td style={{fontSize:'1.5rem',textAlign:'center'}}>{getCategoryIcon(a.category)}</td><td>{a.name}</td><td style={{fontWeight:'bold',color:'#555'}}>{formatCurrency(a.price)}</td><td>{a.serialNumber}</td><td><span className={`badge ${a.status==='AVAILABLE'?'badge-available':'badge-assigned'}`}>{a.status}</span></td><td>{a.assignedTo?<strong>{a.assignedTo.firstName} {a.assignedTo.lastName}</strong>:<span style={{color:'#999'}}>Unassigned</span>}</td><td><div style={{display:'flex',gap:'8px'}}><button className="btn-primary" style={{padding:'6px 10px',background:'#3b82f6'}} onClick={()=>openEditAssetModal(a)}>✏️</button>{a.status==='AVAILABLE'&&<button className="btn-primary" style={{padding:'6px 10px',background:'#64748b'}} onClick={()=>{setSelectedAssetId(a.id);setSelectedEmployeeId("");setIsAssignModalOpen(true);}}>Assign 👤</button>}<button className="btn-primary" style={{padding:'6px 10px',background:'#ef4444'}} onClick={()=>confirmDelete(a.id,'ASSET')}>🗑️</button></div></td></tr>))}</tbody></table></div>
    </>
  );

  const renderEmployees = () => (
    <>
      <div className="header-actions">
        <h1>Employee Directory</h1>
        <div style={{display:'flex',gap:'15px'}}>
          <input type="text" placeholder="🔍 Search..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} style={{padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',width:'200px'}}/>
          {/* NEW EXPORT BUTTON */}
          <button className="btn-primary" style={{backgroundColor: '#10b981'}} onClick={() => exportToCSV(employees, 'employees_export')}>📥 CSV</button>
          <button className="btn-primary" onClick={openAddEmployeeModal}>+ Add</button>
        </div>
      </div>
      <div className="table-container"><table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Dept</th><th>Actions</th></tr></thead><tbody>{filteredEmployees.map(e=>(<tr key={e.id}><td>#{e.id}</td><td style={{fontWeight:'bold'}}>{e.firstName} {e.lastName}</td><td>{e.email}</td><td><span style={{background:'#e2e8f0',padding:'4px 8px',borderRadius:'4px',fontSize:'0.85rem'}}>{e.department}</span></td><td><div style={{display:'flex',gap:'8px'}}><button className="btn-primary" style={{padding:'6px 10px',background:'#3b82f6'}} onClick={()=>openEditEmployeeModal(e)}>✏️</button><button className="btn-primary" style={{padding:'6px 10px',background:'#ef4444'}} onClick={()=>confirmDelete(e.id,'EMPLOYEE')}>🗑️</button></div></td></tr>))}</tbody></table></div>
    </>
  );

  if (!isAuthenticated) return <><LoginPage onLogin={handleLogin} /><ToastContainer position="bottom-right" autoClose={3000} theme="colored" /></>;

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2>📦 AssetMgr</h2>
        <div className={`menu-item ${currentView === 'dashboard' ? 'active' : ''}`} onClick={() => setCurrentView('dashboard')}>📊 Dashboard</div>
        <div className={`menu-item ${currentView === 'inventory' ? 'active' : ''}`} onClick={() => setCurrentView('inventory')}>💻 Assets Inventory</div>
        <div className={`menu-item ${currentView === 'employees' ? 'active' : ''}`} onClick={() => setCurrentView('employees')}>👥 Employees</div>
        <div className={`menu-item ${currentView === 'reports' ? 'active' : ''}`} onClick={() => setCurrentView('reports')}>📈 Reports</div>
        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #334155' }}><div className="menu-item" onClick={handleLogout} style={{ color: '#ef4444' }}>🚪 Logout</div></div>
      </aside>
      <main className="main-content">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'reports' && renderReports()}
        {currentView === 'inventory' && renderInventory()}
        {currentView === 'employees' && renderEmployees()}
      </main>
      {/* Modals are handled below (omitted detailed JSX for brevity as they are same as before, but ensure they are present in your file) */}
      {isAssetModalOpen && ( <div className="modal-overlay"><div className="modal-content"><h2>{editingAssetId?'Edit':'Add'} Asset</h2><div className="form-group"><label>Category</label><select value={assetForm.category} onChange={e=>setAssetForm({...assetForm,category:e.target.value})}><option value="LAPTOP">Laptop 💻</option><option value="PHONE">Phone 📱</option><option value="MONITOR">Monitor 🖥️</option><option value="HEADPHONES">Headphones 🎧</option><option value="ACCESSORY">Accessory 🖱️</option></select></div><div className="form-group"><label>Name</label><input value={assetForm.name} onChange={e=>setAssetForm({...assetForm,name:e.target.value})}/></div><div className="form-group"><label>Price ($)</label><input type="number" value={assetForm.price} onChange={e=>setAssetForm({...assetForm,price:parseFloat(e.target.value)})}/></div><div className="form-group"><label>Serial</label><input value={assetForm.serialNumber} onChange={e=>setAssetForm({...assetForm,serialNumber:e.target.value})}/></div><div className="form-group"><label>Date</label><input type="date" value={assetForm.purchaseDate} onChange={e=>setAssetForm({...assetForm,purchaseDate:e.target.value})}/></div><div style={{textAlign:'right',marginTop:20}}><button className="btn-primary" style={{background:'#94a3b8',marginRight:10}} onClick={()=>setIsAssetModalOpen(false)}>Cancel</button><button className="btn-primary" onClick={handleSaveAsset}>Save</button></div></div></div> )}
      {isEmployeeModalOpen && ( <div className="modal-overlay"><div className="modal-content"><h2>{editingEmployeeId?'Edit':'Add'} Employee</h2><div className="form-group"><label>First Name</label><input value={employeeForm.firstName} onChange={e=>setEmployeeForm({...employeeForm,firstName:e.target.value})}/></div><div className="form-group"><label>Last Name</label><input value={employeeForm.lastName} onChange={e=>setEmployeeForm({...employeeForm,lastName:e.target.value})}/></div><div className="form-group"><label>Email</label><input value={employeeForm.email} onChange={e=>setEmployeeForm({...employeeForm,email:e.target.value})}/></div><div className="form-group"><label>Dept</label><input value={employeeForm.department} onChange={e=>setEmployeeForm({...employeeForm,department:e.target.value})}/></div><div style={{textAlign:'right',marginTop:20}}><button className="btn-primary" style={{background:'#94a3b8',marginRight:10}} onClick={()=>setIsEmployeeModalOpen(false)}>Cancel</button><button className="btn-primary" onClick={handleSaveEmployee}>Save</button></div></div></div> )}
      {isAssignModalOpen && ( <div className="modal-overlay"><div className="modal-content"><h2>Assign</h2><div className="form-group"><label>Employee</label><select style={{width:'100%',padding:8}} value={selectedEmployeeId} onChange={e=>setSelectedEmployeeId(e.target.value)}><option value="">Select...</option>{employees.map(e=><option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}</select></div><div style={{textAlign:'right',marginTop:20}}><button className="btn-primary" style={{background:'#94a3b8',marginRight:10}} onClick={()=>setIsAssignModalOpen(false)}>Cancel</button><button className="btn-primary" onClick={handleAssignAsset}>Confirm</button></div></div></div> )}
      {isDeleteModalOpen && itemToDelete && ( <div className="modal-overlay"><div className="modal-content" style={{maxWidth:450}}><h2 style={{color:'#ef4444'}}>⚠️ Confirm Delete</h2><div className="warning-text">{itemToDelete.type==='EMPLOYEE'?<>Warning: Assets will be returned to stock.</>:<>Action irreversible.</>}</div><div style={{textAlign:'right',marginTop:20}}><button className="btn-primary" style={{background:'#94a3b8',marginRight:10}} onClick={()=>setIsDeleteModalOpen(false)}>Cancel</button><button className="btn-danger" onClick={executeDelete}>Delete</button></div></div></div> )}
      <ToastContainer position="bottom-right" autoClose={3000} theme="colored" />
    </div>
  );
}

export default App;