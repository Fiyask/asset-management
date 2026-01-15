import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  Link,
} from "react-router-dom";

/* ===================== LOCAL STORAGE HELPERS ===================== */
const getData = (key) => JSON.parse(localStorage.getItem(key)) || [];
const setData = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

/* ===================== INITIAL DATA ===================== */
const initializeData = () => {
  if (!localStorage.getItem("users")) {
    setData("users", [
      { id: 1, username: "admin", password: "admin", role: "admin" },
    ]);
  }

  if (!localStorage.getItem("assets")) {
    setData("assets", [
      {
        id: 1,
        name: "Laptop",
        image: "https://via.placeholder.com/300x200?text=Laptop",
        assignedTo: null,
      },
      {
        id: 2,
        name: "Mouse",
        image: "https://via.placeholder.com/300x200?text=Mouse",
        assignedTo: null,
      },
      {
        id: 3,
        name: "Phone",
        image: "https://via.placeholder.com/300x200?text=Phone",
        assignedTo: null,
      },
    ]);
  }

  if (!localStorage.getItem("assetRequests")) {
    setData("assetRequests", []);
  }
};

/* ===================== LOGIN ===================== */
function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const login = () => {
    const user = getData("users").find(
      (u) => u.username === username && u.password === password
    );
    if (!user) return alert("Invalid credentials");

    localStorage.setItem("currentUser", JSON.stringify(user));
    navigate(user.role === "admin" ? "/admin" : "/user");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-200 to-indigo-300">
      <div className="bg-white p-10 rounded-xl shadow-xl w-96">
        <h2 className="text-3xl font-bold text-center mb-6 text-indigo-700">
          Login
        </h2>
        <input
          placeholder="Username"
          className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          placeholder="Password"
          type="password"
          className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          className="w-full bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 transition"
          onClick={login}
        >
          Login
        </button>
        <p className="text-center mt-4 text-gray-600">
          Don't have an account?{" "}
          <Link className="text-indigo-600 font-semibold" to="/signup">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ===================== SIGNUP ===================== */
function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const signup = () => {
    if (!username || !password) return alert("All fields required");

    const users = getData("users");
    if (users.find((u) => u.username === username))
      return alert("Username already exists");

    users.push({ id: Date.now(), username, password, role: "employee" });
    setData("users", users);
    alert("Signup successful");
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-green-200 to-emerald-300">
      <div className="bg-white p-10 rounded-xl shadow-xl w-96">
        <h2 className="text-3xl font-bold text-center mb-6 text-green-700">
          Sign Up
        </h2>
        <input
          placeholder="Username"
          className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          placeholder="Password"
          type="password"
          className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 transition"
          onClick={signup}
        >
          Sign Up
        </button>
        <p className="text-center mt-4 text-gray-600">
          Already have an account?{" "}
          <Link className="text-green-600 font-semibold" to="/">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ===================== ADMIN DASHBOARD ===================== */
function AdminDashboard() {
  const [assets, setAssets] = useState(getData("assets"));
  const [requests, setRequests] = useState(getData("assetRequests"));
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editAssetId, setEditAssetId] = useState("");
  const navigate = useNavigate();

  const approve = (id) => {
    const updatedRequests = requests.map((r) =>
      r.id === id ? { ...r, status: "approved" } : r
    );
    const req = updatedRequests.find((r) => r.id === id);
    const updatedAssets = assets.map((a) =>
      a.id === req.assetId ? { ...a, assignedTo: req.userId } : a
    );

    setData("assets", updatedAssets);
    setData("assetRequests", updatedRequests);
    setAssets(updatedAssets);
    setRequests(updatedRequests);
  };

  const deleteRequest = (id) => {
    const updatedRequests = requests.filter((r) => r.id !== id);
    setData("assetRequests", updatedRequests);
    setRequests(updatedRequests);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setEditText(r.description || "");
    setEditAssetId(r.assetId);
  };

  const saveEdit = () => {
    const updatedRequests = requests.map((r) =>
      r.id === editId
        ? { ...r, description: editText, assetId: Number(editAssetId) }
        : r
    );

    // If approved, also update assignedTo of previous and new asset
    const req = requests.find((r) => r.id === editId);
    const prevAsset = assets.find((a) => a.id === req.assetId);
    const newAsset = assets.find((a) => a.id === Number(editAssetId));

    let updatedAssets = [...assets];
    if (req.status === "approved") {
      updatedAssets = updatedAssets.map((a) =>
        a.id === prevAsset.id
          ? { ...a, assignedTo: null }
          : a.id === newAsset.id
          ? { ...a, assignedTo: req.userId }
          : a
      );
      setData("assets", updatedAssets);
      setAssets(updatedAssets);
    }

    setData("assetRequests", updatedRequests);
    setRequests(updatedRequests);
    setEditId(null);
    setEditText("");
    setEditAssetId("");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Admin Dashboard</h2>
        <button
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          onClick={() => navigate("/")}
        >
          Logout
        </button>
      </div>

      <h3 className="text-xl font-semibold mb-4">Asset Requests</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {requests.map((r) => {
          const asset = getData("assets").find((a) => a.id === r.assetId);
          return (
            <div
              key={r.id}
              className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition flex flex-col justify-between"
            >
              <p>
                <span className="font-semibold">Asset:</span>{" "}
                {asset?.name || "Unknown"}
              </p>
              {editId === r.id ? (
                <select
                  value={editAssetId}
                  onChange={(e) => setEditAssetId(e.target.value)}
                  className="border p-1 rounded w-full mt-2"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              ) : null}
              {editId === r.id ? (
                <input
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="border p-1 rounded w-full mt-2"
                />
              ) : (
                <p>
                  <span className="font-semibold">Description:</span>{" "}
                  {r.description || "-"}
                </p>
              )}
              <p>
                <span className="font-semibold">Status:</span> {r.status}
              </p>
              <div className="flex gap-2 mt-2">
                {r.status === "pending" && (
                  <button
                    className="bg-green-500 text-white p-2 rounded hover:bg-green-600"
                    onClick={() => approve(r.id)}
                  >
                    Approve
                  </button>
                )}
                {editId === r.id ? (
                  <button
                    className="bg-indigo-500 text-white p-2 rounded hover:bg-indigo-600"
                    onClick={saveEdit}
                  >
                    Save
                  </button>
                ) : (
                  <button
                    className="bg-yellow-500 text-white p-2 rounded hover:bg-yellow-600"
                    onClick={() => startEdit(r)}
                  >
                    Edit
                  </button>
                )}
                <button
                  className="bg-red-500 text-white p-2 rounded hover:bg-red-600"
                  onClick={() => deleteRequest(r.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ===================== USER DASHBOARD ===================== */
function UserDashboard() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  const navigate = useNavigate();

  const [assets, setAssets] = useState([]);
  const [requests, setRequests] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState("");
  const [requestText, setRequestText] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  const loadData = () => {
    const allAssets = getData("assets");
    const allRequests = getData("assetRequests");

    const myRequests = allRequests.filter((r) => r.userId === user.id);
    setRequests(myRequests);

    const approvedAssetIds = myRequests
      .filter((r) => r.status === "approved")
      .map((r) => r.assetId);
    setAssigned(allAssets.filter((a) => approvedAssetIds.includes(a.id)));

    setAssets(allAssets.filter((a) => !a.assignedTo));
  };

  useEffect(() => {
    loadData();
    const onStorage = () => loadData();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const requestAsset = () => {
    if (!selectedAsset) return alert("Select asset");
    if (!requestText.trim()) return alert("Enter request description");

    const newRequest = {
      id: Date.now(),
      userId: user.id,
      assetId: Number(selectedAsset),
      status: "pending",
      description: requestText.trim(),
    };

    const updatedRequests = [...getData("assetRequests"), newRequest];
    setData("assetRequests", updatedRequests);
    setRequests((prev) => [...prev, newRequest]);
    setSelectedAsset("");
    setRequestText("");
  };

  const deleteRequest = (id) => {
    const updatedRequests = requests.filter((r) => r.id !== id);
    const allRequests = getData("assetRequests").filter((r) => r.id !== id);
    setData("assetRequests", allRequests);
    setRequests(updatedRequests);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setEditText(r.description || "");
  };

  const saveEdit = () => {
    const updatedRequests = requests.map((r) =>
      r.id === editId ? { ...r, description: editText } : r
    );
    const allRequests = getData("assetRequests").map((r) =>
      r.id === editId ? { ...r, description: editText } : r
    );
    setData("assetRequests", allRequests);
    setRequests(updatedRequests);
    setEditId(null);
    setEditText("");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">User Dashboard</h2>
        <button
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          onClick={() => navigate("/")}
        >
          Logout
        </button>
      </div>

      {/* Request Asset */}
      <div className="bg-white p-6 rounded-xl shadow mb-6">
        <h3 className="text-xl font-semibold mb-4">Request Asset</h3>
        <div className="flex gap-2 mb-2">
          <select
            value={selectedAsset}
            onChange={(e) => setSelectedAsset(e.target.value)}
            className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Select Asset</option>
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <button
            className="bg-indigo-600 text-white px-4 py-3 rounded-lg hover:bg-indigo-700 transition"
            onClick={requestAsset}
          >
            Request
          </button>
        </div>
        <input
          placeholder="Type your request..."
          value={requestText}
          onChange={(e) => setRequestText(e.target.value)}
          className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
      </div>

      {/* Assigned Assets */}
      <h3 className="text-xl font-semibold mb-4">My Assigned Assets</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {assigned.map((a) => (
          <div
            className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition"
            key={a.id}
          >
            <img
              src={a.image}
              alt={a.name}
              className="w-full h-40 object-cover rounded"
            />
            <p className="mt-2 font-semibold">{a.name}</p>
          </div>
        ))}
      </div>

      {/* Request History */}
      <h3 className="text-xl font-semibold mb-4">Request History</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {requests.map((r) => {
          const asset = getData("assets").find((a) => a.id === r.assetId);
          return (
            <div
              key={r.id}
              className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition"
            >
              <p>
                <span className="font-semibold">Asset:</span> {asset?.name}
              </p>
              {editId === r.id ? (
                <input
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="border p-1 rounded w-full mt-2"
                />
              ) : (
                <p>
                  <span className="font-semibold">Description:</span>{" "}
                  {r.description || "-"}
                </p>
              )}
              <p>
                <span className="font-semibold">Status:</span> {r.status}
              </p>
              <div className="flex gap-2 mt-2">
                {editId === r.id ? (
                  <button
                    className="bg-indigo-500 text-white p-2 rounded hover:bg-indigo-600"
                    onClick={saveEdit}
                  >
                    Save
                  </button>
                ) : (
                  <button
                    className="bg-yellow-500 text-white p-2 rounded hover:bg-yellow-600"
                    onClick={() => startEdit(r)}
                  >
                    Edit
                  </button>
                )}
                <button
                  className="bg-red-500 text-white p-2 rounded hover:bg-red-600"
                  onClick={() => deleteRequest(r.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ===================== APP ===================== */
export default function App() {
  useEffect(() => {
    initializeData();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/user" element={<UserDashboard />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
