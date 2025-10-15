// ==============================
// CLIENT.JS – Vollständige Version
// ==============================

document.addEventListener("DOMContentLoaded", async () => {

    const appState = {
	    userName: null,
	    community: null
          }

    const detailBtn = document.getElementById("btn-detailplanung");
    let pipesLayer = null; // Speichert den Layer, damit man ihn wieder entfernen kann

    // --- Karte initialisieren (Deutschland zentriert) ---
    const map = L.map("map").setView([51.0, 10.0], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap",
      maxZoom: 19
    }).addTo(map);

    // cards - left side
    const cards = document.querySelectorAll(".card.collapsible");
    cards.forEach(card => {
      const link = card.querySelector(".more-link");
      const paragraph = card.querySelector("p");
  
      // Anfangszustand: eingeklappt
      card.classList.add("collapsed");
  
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const isCollapsed = card.classList.toggle("collapsed");
        link.textContent = isCollapsed ? "mehr lesen" : "weniger anzeigen";
      });
    });
    
    // --- WebSocket-Verbindung ---
    // const socket = io();
    
    // --- Marker-Handling ---
    let markers = [];
    function addMarker(latlng, componentType, user = null) {
      const name = user || localStorage.getItem("username") || "Anonym";
      const marker = L.marker(latlng).addTo(map);
      marker.bindPopup(`${componentType} (${name})`);
      markers.push({ latlng, componentType, username: name });
      // if (!user) socket.emit("addMarker", { latlng, componentType, username: name });
    }
    
    // Klick auf Karte → Marker hinzufügen
    map.on("click", (e) => {
      const componentType = prompt("Welche Komponente möchtest du hinzufügen? (z. B. PV, Wärmepumpe, etc.)");
      if (componentType) addMarker(e.latlng, componentType);
    });
    
    // Marker von anderen Benutzern empfangen
    //socket.on("markerAdded", (data) => {
    //  if (data.username !== localStorage.getItem("username")) {
    //    addMarker(data.latlng, data.componentType, data.username);
    //  }
    //});
    
    // ==============================
    // LOGIN / REGISTER / LOGOUT
    // ==============================
    
    const loginBtn = document.getElementById("login-btn");
    const registerBtn = document.getElementById("register-btn");
    const logoutBtn = document.getElementById("logout-btn");
    const loginForm = document.getElementById("login-form");
    const welcomeMsg = document.getElementById("welcome-msg");
    const userNameSpan = document.getElementById("user-name");
    const communityNameLabel = document.getElementById("community-name");

async function loadUserData(username, community) {
  console.log("username/community: ", username,community); 
   
  try {
    // --- Communitydaten abrufen ---
    const communityRes = await fetch(`/data/communities.json`);
    // console.log("CommunityRes:", communityRes); 
    const allCommunities = await communityRes.json();
    // console.log("allCommunities:", allCommunities); 
    const communityData = allCommunities[community.toLowerCase()];
    // console.log("communityData:", communityData); 
    if (!communityData) throw new Error("Community nicht gefunden")
    // Linke Spalte füllen
    document.getElementById("strategy-text").textContent = communityData.strategy;
    document.getElementById("project-info").textContent = communityData.projects;

    const chatDiv = document.getElementById("chat-box");
    chatDiv.innerHTML = communityData.chat
      .map(msg => `<p><strong>${msg.user}:</strong> ${msg.message}</p>`)
      .join("");

    const eventsDiv = document.getElementById("events-list");
    eventsDiv.innerHTML = communityData.events.map(e => `<li>${e}</li>`).join("");

    // Rechte Spalte – Community-Daten
    const cd = communityData.data;
    document.getElementById("community-data").innerHTML = `
      <tr><td>Rohrlänge</td><td>${cd.rohrlaenge}</td></tr>
      <tr><td>Gesamter Heizbedarf</td><td>${cd.heizbedarf}</td></tr>
      <tr><td>Liniendichte</td><td>${cd.liniendichte}</td></tr>
      <tr><td>Anschlussquote</td><td>${cd.anschlussquote}</td></tr>
      <tr><td>Anschlussnehmer</td><td>${cd.anschlussnehmer}</td></tr>
    `;

    // --- Benutzerdaten abrufen ---
    const userRes = await fetch(`/userdata/${username}`);
    const userData = await userRes.json();

    // Rechte Spalte – Mein Haus
    console.log("userData: ",userData);
    const house = userData.house;
    document.getElementById("house-data").innerHTML = `
      <tr><td>Heizbedarf</td><td>${house.heizbedarf}</td></tr>
      <tr><td>Heizpreis (Gastherme)</td><td>${house.preis_variante_1}</td></tr>
      <tr><td>Heizpreis (Community)</td><td>${house.preis_variante_2}</td></tr>
      <tr><td>Heizpreis (eigene Luft-Wärmepumpe)</td><td>${house.preis_variante_3}</td></tr>
    `;

    // Projektplanungs-Link
    document.getElementById("open-planner").addEventListener("click", () => {
      window.open(userData.projectLink, "_blank");
    });

  } catch (err) {
    console.error("Fehler beim Laden der Benutzer-/Community-Daten:", err);
  }
}

    
    // --- Hilfsfunktion: Community laden und Karte zentrieren ---
    async function loadCommunity(community) {
      try {
          // fetch(`/community/${community}`)
          // .then(res => {
          const res = await fetch("/data/communities.json"); // gesamte Datei
          if (!res.ok) throw new Error("Client.js: Community nicht gefunden");
          //  return res.json();
          // })
          const allCommunities = await res.json();
          const communityData = allCommunities[community.toLowerCase()]; // z.B. "kassel"
          if (!communityData) throw new Error("Community nicht gefunden");
  
          // .then(data => {
          // Polygon zeichnen
          console.log("Coordinates:", communityData.coordinates); 
          const polygon = L.polygon(communityData.coordinates, {
              color: communityData.color || "#3388ff",
              fillColor: communityData.color || "#3388ff",
              fillOpacity: 0.3,
              weight: 2
            }).addTo(map);
      
            // Karte auf Polygon zentrieren
            map.fitBounds(polygon.getBounds());

            // UI-Felder befüllen
            document.getElementById("community-name").textContent = "Community: " + communityData.name;
        }
        catch(err) {
          console.error("Fehler beim Laden des Community-Polygons:", err);
          alert("client.js: Community-Polygon konnte nicht geladen werden.");
        }
    }
    
    // --- Login ---
    loginBtn.addEventListener("click", async () => {
      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value.trim();
      console.log("Übergebene Credentials: ",username,password);
      if (!username || !password) return alert("Bitte Benutzername und Passwort eingeben");
      try {
          // Benutzer aus user.json suchen
	  console.log("Vor fethc") 
          const user = await fetch(`/userdata/${username}`).then(res => res.json());
          // const user = users.find(u => u.username === username && u.password === password);
	  console.log("user = ",user);      
	  console.log("password = ",user.password);      
	  if (user.password !== password) {
            alert("Falsches Passwort");
            return;
          }
          const community = user.community;
          appState.userName =  username;
          appState.community = community;
    
          // Benutzer lokal speichern
          localStorage.setItem("username", username);
          localStorage.setItem("community", community);
    
          // UI aktualisieren
          userNameSpan.textContent = user.username;
          // userNameSpan.textContent = username; waere diese variante identisch mit der darueber?
          communityNameLabel.textContent = community;
          communityNameLabel.classList.remove("hidden");
          loginForm.style.display = "none";
          welcomeMsg.classList.remove("hidden");
  
          console.log("Community-Name:", community); 
          await loadUserData(username, community); 
          // Community laden
          loadCommunity(community);
      } catch (err) {
          console.error("Fehler beim Login:", err);   
      } 
    });
    
    // --- Registrierung ---
    registerBtn.addEventListener("click", () => {
      alert("Registrierungs-Funktion folgt...");
    });
    
    // --- Logout ---
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("username");
      localStorage.removeItem("community");
      loginForm.style.display = "flex";
      welcomeMsg.classList.add("hidden");
      communityNameLabel.classList.add("hidden");
    });

    detailBtn.addEventListener("click", async () => {
        // Falls Layer bereits existiert → wieder ausblenden
        if (pipesLayer) {
          map.removeLayer(pipesLayer);
          pipesLayer = null;
          detailBtn.textContent = "Detail-Planung anzeigen";
          return;
        }
    
        try {
          // GeoJSON-Datei laden
          const response = await fetch("data/pipes.json");
          const pipeData = await response.json();
    
          // Layer hinzufügen
          pipesLayer = L.geoJSON(pipeData, {
            style: feature => ({
              color: "#0066ff",
              weight: 3,
              opacity: 0.8
            }),
            onEachFeature: (feature, layer) => {
              const props = feature.properties;
              layer.bindPopup(`
                <strong>${props.Name}</strong><br>
                Typ: ${props.Typ}<br>
                Durchmesser: ${props.Durchmesse} mm<br>
                Länge: ${props.Laenge.toFixed(1)} m
              `);
            }
          }).addTo(map);
    
          // Karte auf den Bereich der Leitungen zoomen
          map.fitBounds(pipesLayer.getBounds());
    
          detailBtn.textContent = "Detail-Planung ausblenden";
    
        } catch (err) {
          console.error("Fehler beim Laden der Rohrdaten:", err);
          alert("Die Rohrleitungsdaten konnten nicht geladen werden.");
        }
      });
    
    // ==============================
    // Auto-Login falls LocalStorage vorhanden
    // ==============================
    const savedUser = localStorage.getItem("username");
    const savedCommunity = localStorage.getItem("community");
    if (savedUser && savedCommunity) {
      userNameSpan.textContent = savedUser;
      communityNameLabel.textContent = savedCommunity;
      loginForm.style.display = "none";
      welcomeMsg.classList.remove("hidden");
      communityNameLabel.classList.remove("hidden");
    
      loadCommunity(savedCommunity);
      await loadUserData(savedUser, savedCommunity); 
    }
});
