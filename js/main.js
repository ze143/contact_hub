var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("addressInput");
var groupInput = document.getElementById("groupInput");
var noteInput = document.getElementById("noteInput");
const favoriteCheck = document.getElementById("favoriteCheck");
const emergencyCheck = document.getElementById("emergencyCheck");

var contactList = [];

if (localStorage.getItem("contactList") !== null) {
  contactList = JSON.parse(localStorage.getItem("contactList"));
  displayContacts();
}

function addContact() {
  if (!validateContact()) {
    return; 
  }

  var contact = {
    name: fullNameInput.value,
    phone: phoneNumberInput.value,
    email: emailAddressInput.value,
    address: addressInput.value,
    group: groupInput.value,
    notes: noteInput.value,
    favorite: favoriteCheck.checked,
    emergency: emergencyCheck.checked,
  };

  contactList.push(contact);
  localStorage.setItem("contactList", JSON.stringify(contactList));

  displayContacts();
  updateStats();
  resetAllInputs();

  var modal = bootstrap.Modal.getInstance(
    document.getElementById("exampleModalToggle"),
  );
  modal.hide();
}

function editContact(index) {
  const contact = contactList[index];

  fullNameInput.value = contact.name || "";
  phoneNumberInput.value = contact.phone || "";
  emailAddressInput.value = contact.email || "";
  addressInput.value = contact.address || "";
  groupInput.value = contact.group || "Select a group";
  noteInput.value = contact.notes || "";
  favoriteCheck.checked = contact.favorite || false;
  emergencyCheck.checked = contact.emergency || false;

  document.querySelector("#exampleModalToggle .modal-title").textContent =
    "Edit Contact";

  const saveButton = document.querySelector(".modal-footer .save");
  saveButton.innerHTML = '<i class="fas fa-save"></i> Update Contact';

  saveButton.setAttribute("onclick", `updateContact(${index})`);

  const modal = new bootstrap.Modal(
    document.getElementById("exampleModalToggle"),
  );
  modal.show();
}

function updateContact(index) {
  if (!validateContact()) {
    return; 
  }

  contactList[index] = {
    name: fullNameInput.value,
    phone: phoneNumberInput.value,
    email: emailAddressInput.value,
    address: addressInput.value,
    group: groupInput.value,
    notes: noteInput.value,
    favorite: favoriteCheck.checked,
    emergency: emergencyCheck.checked,
  };

  localStorage.setItem("contactList", JSON.stringify(contactList));

  displayContacts();
  updateStats();
  resetAllInputs();

  const saveButton = document.querySelector(".modal-footer .save");
  saveButton.innerHTML = '<i class="fas fa-check"></i> Save contact';
  saveButton.setAttribute("onclick", "addContact()");

  document.querySelector("#exampleModalToggle .modal-title").textContent =
    "Add New Contact";

  const modal = bootstrap.Modal.getInstance(
    document.getElementById("exampleModalToggle"),
  );
  modal.hide();
}

function deleteContact(index) {
  const contactName = contactList[index].name || "Unknown";

  Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete "${contactName}" from your contacts. You won't be able to revert this!`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      contactList.splice(index, 1);
      localStorage.setItem("contactList", JSON.stringify(contactList));
      displayContacts();
      updateStats();

      Swal.fire({
        title: "Deleted!",
        text: `"${contactName}" has been deleted successfully.`,
        icon: "success",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    }
  });
}

function resetAllInputs() {
  fullNameInput.value = "";
  phoneNumberInput.value = "";
  emailAddressInput.value = "";
  addressInput.value = "";
  groupInput.value = "Select a group";
  noteInput.value = "";
  favoriteCheck.checked = false;
  emergencyCheck.checked = false;

  const inputs = [
    fullNameInput,
    phoneNumberInput,
    emailAddressInput,
    addressInput,
    groupInput,
  ];
  inputs.forEach((input) => {
    input.classList.remove("is-valid", "is-invalid");
  });
}

function displayContacts(filterTerm = '') {
  var contacts = "";
  const searchTerm = filterTerm.toLowerCase().trim();

  let filteredList = contactList;
  if (searchTerm !== '') {
    filteredList = contactList.filter(contact => 
      contact.name.toLowerCase().includes(searchTerm) ||
      contact.phone.toLowerCase().includes(searchTerm) ||
      contact.email.toLowerCase().includes(searchTerm)
    );
  }

  if (filteredList.length === 0 && searchTerm !== '') {
    rowdata.style.display = "none";
    contactTable.style.display = "block";
    document.getElementById("contactTable").innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="mb-4">
          <i class="fas fa-search fa-3x text-muted" style="font-size: 4rem;"></i>
        </div>
        <h3 class="text-muted">No contacts found</h3>
        <p class="text-muted">Try searching with different keywords!</p>
      </div>
    `;
    displayFavContacts();
    displayEmgContacts();
    return;
  }

  if (contactList.length === 0) {
    rowdata.style.display = "flex";
    contactTable.style.display = "none";
    contactTable.innerHTML = "";
    displayFavContacts();
    displayEmgContacts();
    return;
  }

  rowdata.style.display = "none";
  contactTable.style.display = "block";

  const displayList = searchTerm !== '' ? filteredList : contactList;

  for (var i = 0; i < displayList.length; i++) {
    const originalIndex = contactList.indexOf(displayList[i]);
    
    const fullName = displayList[i].name || "Unknown";
    const words = fullName.trim().split(" ");
    const initials =
      words[0]?.charAt(0).toUpperCase() +
      (words[1]?.charAt(0).toUpperCase() || "");

    contacts += `
      <div class="col-6 p-2">
        <div class="contact bg-white ${displayList[i].favorite ? 'contact-favorite' : ''} ${displayList[i].emergency ? 'contact-emergency' : ''}">
          <div class="head-contact d-flex align-items-center justify-content-start gap-2 flex-nowrap">
            <div class="contact-badge position-relative flex-shrink-0">
              <h1 id="contactBadge">${initials}</h1>
              <div class="decleration-badge">
                ${displayList[i].favorite ? '<i class="fas fa-star fav"></i>' : ""}
                ${displayList[i].emergency ? '<i class="fas fa-heart-pulse emg"></i>' : ""}
              </div>
            </div>
            
            <div class="contact-info flex-grow-1 overflow-hidden">
              <h5 id="contactName" class="text-truncate" style="max-width: 140px; font-size: 15px; font-weight: 600; margin: 0;">
                ${displayList[i].name || "Unknown"}
              </h5>
              <p id="contactPhone" class="d-flex align-items-center gap-1 text-truncate" style="max-width: 140px; font-size: 13px; margin: 0; color: gray;">
                <i class="fas fa-phone flex-shrink-0" style="font-size: 12px;"></i>
                <span class="text-truncate">${displayList[i].phone || "N/A"}</span>
              </p>
            </div>
          </div>

          <div class="info-contact">
            <div class="contact-email d-flex align-items-center gap-2">
              <i class="fas fa-envelope"></i>
              <p id="contactEmail" class="text-truncate">${displayList[i].email || "N/A"}</p>
            </div>
            <div class="contact-address d-flex align-items-center gap-2">
              <i class="fas fa-map-marker-alt"></i>
              <p id="contactAddress" class="text-truncate">${displayList[i].address || "N/A"}</p>
            </div>
          </div>

          <div class="d-flex align-content-center justify-content-start flex-wrap">
            <p id="badgeContactGroup" class="badge-contact-group">
              ${displayList[i].group || "No group"}
            </p>
            ${displayList[i].emergency ? '<p id="badgeContactEmergency" class="badge-contact-emergency"><i class="fas fa-heart-pulse"></i>Emergency</p>' : ""}
          </div>

          <div class="footer-contact d-flex justify-content-between align-content-center">
            <div class="left d-flex justify-content-start align-items-center gap-1">
              <div class="call-icon">
                <button onclick="window.location.href='tel:${displayList[i].phone}'">
                  <i class="fas fa-phone"></i>
                </button>
              </div>
              <div class="mail-icon">
                <button onclick="window.location.href='mailto:${displayList[i].email}'">
                  <i class="fas fa-envelope"></i>
                </button>
              </div>
            </div>
            <div class="right d-flex justify-content-end align-items-center gap-1 flex-shrink-0">
              <div class="favorite">
                <button onclick="toggleFavorite(${originalIndex})" title="Toggle Favorite">
                  <i class="fas fa-star ${displayList[i].favorite ? 'fav-active' : ''}"></i>
                </button>
              </div>
              <div class="emergency">
                <button onclick="toggleEmergency(${originalIndex})" title="Toggle Emergency">
                  <i class="fas fa-heart-pulse ${displayList[i].emergency ? 'emg-active' : ''}"></i>
                </button>
              </div>
              <div class="edit">
                <button onclick="editContact(${originalIndex})"><i class="fas fa-pen"></i></button>
              </div>
              <div class="delete">
                <button onclick="deleteContact(${originalIndex})"><i class="fas fa-trash"></i></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById("contactTable").innerHTML = `<div class="row">${contacts}</div>`;
  displayFavContacts();
  displayEmgContacts();
  updateStats();
}

function searchContacts() {
  const searchInput = document.querySelector('.search-bar input');
  const searchTerm = searchInput.value;
  displayContacts(searchTerm);
}

document.addEventListener('DOMContentLoaded', function() {
  const searchInput = document.querySelector('.search-bar input');
  if (searchInput) {
    searchInput.addEventListener('input', searchContacts);
  }
});


function displayFavContacts() {
  var favContacts = "";

  const favoriteContacts = contactList.filter(
    (contact) => contact.favorite === true,
  );

  if (favoriteContacts.length === 0) {
    favContacts = `
      <div class="card-fav-empty">
        <p>No favorites yet</p>
      </div>
    `;
    document.getElementById("contactsFavContainer").innerHTML = favContacts;
  } else {
    for (var i = 0; i < favoriteContacts.length; i++) {
      const contact = favoriteContacts[i];
      const fullName = contact.name || "Unknown";
      const words = fullName.trim().split(" ");
      const initials =
        words[0]?.charAt(0).toUpperCase() +
        (words[1]?.charAt(0).toUpperCase() || "");

      favContacts += `
        <div class="contact d-flex flex-wrap align-items-center justify-content-start gap-3">
          <div class="contact-badge">
            <h1>${initials}</h1>
          </div>
          <div class="contact-info ">
            <h5>${contact.name || "Unknown"}</h5>
            <p>${contact.phone || "N/A"}</p>
          </div>
          <div class="call">
            <button onclick="window.location.href='tel:${contact.phone}'">
              <i class="fas fa-phone"></i>
            </button>
          </div>
        </div>
      `;
    }
    document.getElementById("contactsFavContainer").innerHTML = favContacts;
  }
}

function displayEmgContacts() {
  var emgContacts = "";

  const emergencyContact = contactList.filter(
    (contact) => contact.emergency === true,
  );

  if (emergencyContact.length === 0) {
    emgContacts = `
      <div class="card-emergency-empty">
        <p>No emergency contacts</p>
      </div>
    `;
    document.getElementById("contactsEmergencyContainer").innerHTML =
      emgContacts;
  } else {
    for (var i = 0; i < emergencyContact.length; i++) {
      const contact = emergencyContact[i];
      const fullName = contact.name || "Unknown";
      const words = fullName.trim().split(" ");
      const initials =
        words[0]?.charAt(0).toUpperCase() +
        (words[1]?.charAt(0).toUpperCase() || "");

      emgContacts += `
        <div class="contact d-flex flex-wrap align-items-center justify-content-start gap-3">
          <div class="contact-badge">
            <h1>${initials}</h1>
          </div>
          <div class="contact-info">
            <h5>${contact.name || "Unknown"}</h5>
            <p>${contact.phone || "N/A"}</p>
          </div>
          <div class="call">
            <button onclick="window.location.href='tel:${contact.phone}'">
              <i class="fas fa-phone"></i>
            </button>
          </div>
        </div>
      `;
    }
    document.getElementById("contactsEmergencyContainer").innerHTML =
      emgContacts;
  }
}

function updateStats() {
  const total = contactList.length;
  const favorites = contactList.filter((c) => c.favorite).length;
  const emergencies = contactList.filter((c) => c.emergency).length;

  document.getElementById("numberOfContacts").innerHTML = total;
  document.getElementById("totalContacts").innerHTML = total;
  document.getElementById("totalFavoriteContacts").innerHTML = favorites;
  document.getElementById("totalEmergencyContacts").innerHTML = emergencies;
}

function validateContact() {
  let isValid = true;
  let errorMessage = "";

  const name = fullNameInput.value.trim();
  if (name === "") {
    errorMessage += "• Full Name is required\n";
    isValid = false;
    fullNameInput.classList.add("is-invalid");
  } else if (name.length < 3) {
    errorMessage += "• Full Name must be at least 3 characters\n";
    isValid = false;
    fullNameInput.classList.add("is-invalid");
  } else {
    fullNameInput.classList.remove("is-invalid");
    fullNameInput.classList.add("is-valid");
  }

  const phone = phoneNumberInput.value.trim();
  const phoneRegex = /^[0-9]{10,15}$/;
  if (phone === "") {
    errorMessage += "• Phone Number is required\n";
    isValid = false;
    phoneNumberInput.classList.add("is-invalid");
  } else if (!phoneRegex.test(phone)) {
    errorMessage += "• Phone Number must be 10-15 digits only\n";
    isValid = false;
    phoneNumberInput.classList.add("is-invalid");
  } else {
    phoneNumberInput.classList.remove("is-invalid");
    phoneNumberInput.classList.add("is-valid");
  }

  const email = emailAddressInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email !== "" && !emailRegex.test(email)) {
    errorMessage += "• Please enter a valid email address\n";
    isValid = false;
    emailAddressInput.classList.add("is-invalid");
  } else {
    emailAddressInput.classList.remove("is-invalid");
    if (email !== "") {
      emailAddressInput.classList.add("is-valid");
    }
  }

  const address = addressInput.value.trim();
  if (address !== "" && address.length < 3) {
    errorMessage += "• Address must be at least 3 characters\n";
    isValid = false;
    addressInput.classList.add("is-invalid");
  } else {
    addressInput.classList.remove("is-invalid");
    if (address !== "") {
      addressInput.classList.add("is-valid");
    }
  }

  const group = groupInput.value;
  if (group === "Select a group") {
    errorMessage += "• Please select a group\n";
    isValid = false;
    groupInput.classList.add("is-invalid");
  } else {
    groupInput.classList.remove("is-invalid");
    groupInput.classList.add("is-valid");
  }

  if (!isValid) {
    Swal.fire({
      title: "Validation Error",
      text: errorMessage,
      icon: "error",
      confirmButtonColor: "#d33",
      confirmButtonText: "OK",
    });
    return false;
  }

  return true;
}

function toggleFavorite(index) {
  contactList[index].favorite = !contactList[index].favorite;
  localStorage.setItem("contactList", JSON.stringify(contactList));
  displayContacts();
  updateStats();
}

function toggleEmergency(index) {
  contactList[index].emergency = !contactList[index].emergency;
  localStorage.setItem("contactList", JSON.stringify(contactList));
  displayContacts();
  updateStats();
}


displayFavContacts();
displayEmgContacts();
updateStats();
