// need to run these commands to install leaflet for project
// npm install --save leaflet
// npm install --save @types/leaflet @types/geojson

// need to import things from leafletJS
import L from "leaflet";
//import { map, latLng, tileLayer, MapOptions } from "leaflet";

import "leaflet/dist/leaflet.css";

// --------------------------------
// potential fix for marker not rendering
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
    import markerIcon from 'leaflet/dist/images/marker-icon.png';
    import markerShadow from 'leaflet/dist/images/marker-shadow.png';

    // This is crucial to prevent Leaflet from trying to load images from default paths
    delete (L.Icon.Default.prototype as any)._getIconUrl;

    L.Icon.Default.mergeOptions({
      iconRetinaUrl: markerIcon2x,
      iconUrl: markerIcon,
      shadowUrl: markerShadow,
    });

// --------------------------------

//
let apiCallPrefix =
  "https://geo.ipify.org/api/v2/country,city?apiKey=at_uD1g4uqDN1SWK9nnDQx1xjB7nFC8V";
let apiCallValue = "";

// define subinterfaces for main data interface
interface LocationObj {
  country: string;
  region: string;
  city: string;
  lat: number;
  lng: number;
  postalCode: string;
  timezone: string;
  geonameId: number;
}

interface AutonomousSystem {
  asn: number;
  name: string;
  route: string;
  domains: string;
  type: string;
}

// define an interface for the data
interface IpGeoData {
  ip: string;
  location: LocationObj;
  domains: [];
  as: AutonomousSystem;
  isp: string;
}

// initial webpage setup ----------------

// hardcoded example data
const testOutput: string = `{
    "ip": "8.8.8.8",
    "location": {
        "country": "US",
        "region": "California",
        "city": "Mountain View",
        "lat": 37.40599,
        "lng": -122.078514,
        "postalCode": "94043",
        "timezone": "-07:00",
        "geonameId": 5375481
    },
    "domains": [
        "0d2.net",
        "003725.com",
        "0f6.b0094c.cn",
        "007515.com",
        "0guhi.jocose.cn"
    ],
    "as": {
        "asn": 15169,
        "name": "Google LLC",
        "route": "8.8.8.0/24",
        "domain": "https://about.google/intl/en/",
        "type": "Content"
    },
    "isp": "Google LLC"
}`;

console.log(testOutput);

// parse data
let data: IpGeoData;

let mapLatitude: number = 0;
let mapLongitude: number  = 0;

try {
  data = JSON.parse(testOutput); // Type assertion
  console.log(data); // Accessing properties with type safety
  mapLatitude = data.location.lat;
  mapLongitude = data.location.lng;
} catch (error) {
  console.error("Error parsing JSON:", error);
}

// obtain values from data
// this says data is used before being assigned, but it works...
// let sleeping dogs lie
// console.log("latitude: " + data.location.lat);
// console.log("longitude: " + data.location.lng);
// var mapLatitude = data.location.lat;
// var mapLongitude = data.location.lng;

// call the map API to display location
// step 1
//var slavmap = L.map('slavmap').setView([51.505, -0.09], 13);
var slavmap = L.map("slavmap").setView([mapLatitude, mapLongitude], 13);

// step 2
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(slavmap);

// add marker
// var marker = L.marker([51.5, -0.09]).addTo(map);
var marker = L.marker([mapLatitude, mapLongitude]).addTo(slavmap);

// set default values to information display
// obtain the relevant elements for rendering outputs
const ipAddressValue = document.getElementById("ipAddressValue")!;
const locationValue = document.getElementById("locationValue")!;
const timezoneValue = document.getElementById("timezoneValue")!;
const ispValue = document.getElementById("ispValue")!;

const searchQueryInput = document.getElementById("ipInputField")! as HTMLInputElement;
const searchQueryButton = document.getElementById("searchIP")!;

// set default values
// ipAddressValue.innerHTML = data.ip;
// locationValue.innerHTML =
//   data.location.city +
//   ", " +
//   data.location.region +
//   " " +
//   data.location.postalCode;
// timezoneValue.innerHTML = "UTC " + data.location.timezone;
// ispValue.innerHTML = data.isp;
// displayResults(data);

// event handler for IP search
searchQueryButton.addEventListener("click", function () {
  console.log("you clicked the button");

  // reset apiCallValue
  apiCallValue = "";

  // obtain search query
  var searchValue = searchQueryInput.value;
  console.log(`you searched for ${searchValue}`);

  // determine if search query is an IP or domain

  var isDomain = extractTLD(searchValue);
  //console.log(Boolean(isDomain));

  var isIP = extractIP(searchValue);
  //console.log(`is IP: ${Boolean(isIP)}`);

  if (Boolean(isDomain)) {
    apiCallValue = apiCallPrefix + "&domain=" + searchValue;
    //console.log(apiCallValue);
  }
  if (Boolean(isIP)) {
    apiCallValue = apiCallPrefix + "&ipAddress=" + searchValue;
    //console.log(apiCallValue);
  }

  if (!Boolean(apiCallValue)) {
    //console.log("invalid entry")
    alert("Please enter a valid IPv4 address or domain name.");
    return null;
  }

  // call API
  //console.log("this part of the code executes");
  console.log(apiCallValue);
  //-----------------------------
  fetch(apiCallValue)
    .then((response) => {
      // Check if the network response was successful
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      // Parse the JSON data from the response
      return response.json();
    })
    .then((data) => {
      // Handle the parsed data
      console.log(data);
      // display data
      displayResults(data);

      // update map
      mapLatitude = data.location.lat;
      mapLongitude = data.location.lng;
      slavmap.setView([mapLatitude, mapLongitude], 13);
      marker.remove();
      L.marker([mapLatitude, mapLongitude]).addTo(slavmap);
    })
    .catch((error) => {
      // Handle any errors that occurred during the fetch operation
      console.error("Error fetching data:", error);
      alert("Error fetching data:" + error);
    });

  //-----------------------------

  // display results
//   displayResults(data);
//   mapLatitude = 34.14778;
//   mapLongitude = -118.14452;
//   slavmap.setView([mapLatitude, mapLongitude], 13);
//   marker.remove();
//   L.marker([mapLatitude, mapLongitude]).addTo(slavmap);
});

// helper function to determine if search query is a domain
function extractTLD(url: string) {
  // Regular expression to capture the TLD (e.g., .com, .org, .co.uk)
  // This regex looks for the last dot followed by 2 to 6 alphanumeric characters,
  // optionally followed by another dot and 2 alphanumeric characters for country code TLDs.
  const tldRegex = /\.([a-z0-9]{2,6})(?:\.[a-z]{2})?$/i;

  const match = url.match(tldRegex);

  if (match && match[0]) {
    return match[0]; // Returns the full TLD (e.g., ".com", ".co.uk")
  } else {
    return null; // No TLD found
  }
}

function extractIP(myIP: string) {
  const ipRegex =
    /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/;

  const match = myIP.match(ipRegex);
  if (match && match[0]) {
    return match[0]; // Returns the full IP
  } else {
    return null; // No IP found
  }
}

// function to display data results
function displayResults(data: IpGeoData) {
  ipAddressValue.innerHTML = data.ip;
  locationValue.innerHTML =
    data.location.city +
    ", " +
    data.location.region +
    " " +
    data.location.postalCode;
  timezoneValue.innerHTML = "UTC " + data.location.timezone;
  ispValue.innerHTML = data.isp;
}
