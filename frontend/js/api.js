const API_URL = "http://127.0.0.1:8000"

const getToken = () => {
  return localStorage.getItem("token")
}

async function apiFetch(path, options = {}) {
    const headers = { ...options.headers};
    const token = getToken();
    if(token) headers.Authorization = `Bearer ${token}`;

    let response;
    try{
        response = await fetch(API_URL + path, { ...options, headers });
    }catch{
        throw new Error("Cannot reach the server. Is Backend running?");
    }

    if(response.status === 204)return null;
    const data = await response.json().catch(() => ({}));

    if(!response.ok){
        if(response.status === 401 && token){
            localStorage.removeItem("token");
            showAuth();
        }
        throw new Error(data.detail || "Unknown error");
    }
    return data;
}