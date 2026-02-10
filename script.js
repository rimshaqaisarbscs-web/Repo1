// Contact Management App
class ContactManager {
    constructor() {
        this.contacts = this.loadFromLocalStorage();
        this.editingId = null;
        this.init();
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.renderContacts();
    }

    cacheElements() {
        this.form = document.getElementById('contactForm');
        this.nameInput = document.getElementById('contactName');
        this.emailInput = document.getElementById('contactEmail');
        this.phoneInput = document.getElementById('contactPhone');
        this.addressInput = document.getElementById('contactAddress');
        this.submitBtn = document.getElementById('submitBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.contactsList = document.getElementById('contactsList');
        this.contactCount = document.getElementById('contactCount');
        this.searchInput = document.getElementById('searchInput');
    }

    attachEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.clearBtn.addEventListener('click', () => this.clearForm());
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
    }

    handleFormSubmit(e) {
        e.preventDefault();

        const contactData = {
            name: this.nameInput.value.trim(),
            email: this.emailInput.value.trim(),
            phone: this.phoneInput.value.trim(),
            address: this.addressInput.value.trim()
        };

        // Validation
        if (!this.validateContact(contactData)) {
            alert('Please fill in all required fields correctly!');
            return;
        }

        if (this.editingId) {
            // Update existing contact
            this.updateContact(this.editingId, contactData);
            this.editingId = null;
        } else {
            // Add new contact
            this.addContact(contactData);
        }

        this.clearForm();
        this.renderContacts();
        this.saveToLocalStorage();
    }

    validateContact(contact) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9\s\-+()]+$/;

        return (
            contact.name &&
            contact.name.length > 0 &&
            emailRegex.test(contact.email) &&
            phoneRegex.test(contact.phone)
        );
    }

    addContact(data) {
        const contact = {
            id: Date.now(),
            ...data,
            createdAt: new Date().toLocaleString()
        };
        this.contacts.push(contact);
        this.showNotification('✓ Contact added successfully!');
    }

    updateContact(id, data) {
        const contact = this.contacts.find(c => c.id === id);
        if (contact) {
            Object.assign(contact, data);
            this.showNotification('✓ Contact updated successfully!');
        }
    }

    deleteContact(id) {
        if (confirm('Are you sure you want to delete this contact?')) {
            this.contacts = this.contacts.filter(c => c.id !== id);
            this.renderContacts();
            this.saveToLocalStorage();
            this.showNotification('✓ Contact deleted successfully!');
        }
    }

    editContact(id) {
        const contact = this.contacts.find(c => c.id === id);
        if (contact) {
            this.nameInput.value = contact.name;
            this.emailInput.value = contact.email;
            this.phoneInput.value = contact.phone;
            this.addressInput.value = contact.address;
            this.editingId = id;
            this.submitBtn.innerHTML = '<i class="fas fa-edit"></i> Update Contact';
            this.clearBtn.style.display = 'block';
            this.nameInput.focus();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    clearForm() {
        this.form.reset();
        this.editingId = null;
        this.submitBtn.innerHTML = '<i class="fas fa-save"></i> Add Contact';
        this.clearBtn.style.display = 'none';
    }

    handleSearch(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = this.contacts.filter(contact =>
            contact.name.toLowerCase().includes(searchTerm) ||
            contact.email.toLowerCase().includes(searchTerm) ||
            contact.phone.includes(searchTerm)
        );
        this.renderContacts(filtered);
    }

    renderContacts(contactsToRender = this.contacts) {
        this.contactCount.textContent = this.contacts.length;

        if (contactsToRender.length === 0) {
            this.contactsList.innerHTML = `
                <div class="empty-state text-center py-5 w-100">
                    <i class="fas fa-inbox" style="font-size: 3rem; color: #bbb;"></i>
                    <p class="text-muted mt-3">${this.searchInput.value ? 'No contacts found!' : 'No contacts yet. Add your first contact!'}</p>
                </div>
            `;
            return;
        }

        this.contactsList.innerHTML = contactsToRender.map(contact => `
            <div class="contact-card">
                <div class="contact-avatar">
                    ${this.getInitials(contact.name)}
                </div>
                <div class="contact-header">
                    <div class="contact-name">${contact.name}</div>
                </div>
                <div class="contact-info">
                    <i class="fas fa-envelope"></i>
                    <span>${contact.email}</span>
                </div>
                <div class="contact-info">
                    <i class="fas fa-phone"></i>
                    <span>${contact.phone}</span>
                </div>
                ${contact.address ? `
                    <div class="contact-address">
                        <i class="fas fa-map-marker-alt"></i> ${contact.address}
                    </div>
                ` : ''}
                <div class="contact-actions">
                    <button class="btn-edit" onclick="contactManager.editContact(${contact.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="contactManager.deleteContact(${contact.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    getInitials(name) {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    }

    saveToLocalStorage() {
        localStorage.setItem('contacts', JSON.stringify(this.contacts));
    }

    loadFromLocalStorage() {
        const data = localStorage.getItem('contacts');
        return data ? JSON.parse(data) : [];
    }

    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            font-weight: 600;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            @keyframes slideOutRight {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(100px);
                }
            }
        `;
        document.head.appendChild(style);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Export contacts as JSON
    exportContacts() {
        const dataStr = JSON.stringify(this.contacts, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `contacts_${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
    }

    // Import contacts from JSON
    importContacts(jsonString) {
        try {
            const imported = JSON.parse(jsonString);
            if (Array.isArray(imported)) {
                this.contacts = [...this.contacts, ...imported];
                this.saveToLocalStorage();
                this.renderContacts();
                this.showNotification('✓ Contacts imported successfully!');
            }
        } catch (error) {
            alert('Invalid JSON format!');
        }
    }
}

// Initialize the Contact Manager when DOM is ready
let contactManager;
document.addEventListener('DOMContentLoaded', () => {
    contactManager = new ContactManager();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + N for new contact
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        contactManager.clearForm();
        document.getElementById('contactName').focus();
    }
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
});
