/* ===========================
   SPICE GARDEN - MAIN JS
   Form validation, navbar, filters
=========================== */

document.addEventListener('DOMContentLoaded', function () {

    // =====================
    // 1. NAVBAR SCROLL EFFECT
    // =====================
    const navbar = document.getElementById('mainNav');
    if (navbar) {
        window.addEventListener('scroll', function () {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // =====================
    // 2. SET MINIMUM DATE (Reservation form)
    // =====================
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    // =====================
    // 3. CHARACTER COUNTERS
    // =====================
    const requestsField = document.getElementById('requests');
    const requestsCount = document.getElementById('requestsCount');
    if (requestsField && requestsCount) {
        requestsField.addEventListener('input', function () {
            requestsCount.textContent = this.value.length;
        });
    }

    const messageField = document.getElementById('contactMessage');
    const messageCount = document.getElementById('messageCount');
    if (messageField && messageCount) {
        messageField.addEventListener('input', function () {
            messageCount.textContent = this.value.length;
        });
    }

    // =====================
    // 4. FORM VALIDATION HELPERS
    // =====================
    function validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    function validatePhone(phone) {
        const regex = /^[0-9+\s\-]{7,15}$/;
        return regex.test(phone);
    }

    function showError(input, message) {
        input.classList.add('is-invalid');
        input.classList.remove('is-valid');
        const feedback = input.nextElementSibling;
        if (feedback && feedback.classList.contains('invalid-feedback')) {
            feedback.textContent = message;
        }
    }

    function showValid(input) {
        input.classList.remove('is-invalid');
        input.classList.add('is-valid');
    }

    function clearValidation(input) {
        input.classList.remove('is-invalid', 'is-valid');
    }

    // =====================
    // 5. RESERVATION FORM SUBMISSION
    // =====================
    const submitBooking = document.getElementById('submitBooking');
    if (submitBooking) {
        submitBooking.addEventListener('click', function () {
            const name = document.getElementById('fullName');
            const email = document.getElementById('email');
            const phone = document.getElementById('phone');
            const guests = document.getElementById('guests');
            const date = document.getElementById('date');
            const time = document.getElementById('time');
            const requests = document.getElementById('requests');

            let isValid = true;

            // Validate Name
            if (!name.value.trim() || name.value.trim().length < 2) {
                showError(name, 'Please enter your full name (at least 2 characters).');
                isValid = false;
            } else {
                showValid(name);
            }

            // Validate Email
            if (!validateEmail(email.value.trim())) {
                showError(email, 'Please enter a valid email address.');
                isValid = false;
            } else {
                showValid(email);
            }

            // Validate Phone
            if (!validatePhone(phone.value.trim())) {
                showError(phone, 'Please enter a valid phone number.');
                isValid = false;
            } else {
                showValid(phone);
            }

            // Validate Guests
            if (!guests.value) {
                showError(guests, 'Please select the number of guests.');
                isValid = false;
            } else {
                showValid(guests);
            }

            // Validate Date
            const today = new Date().toISOString().split('T')[0];
            if (!date.value || date.value < today) {
                showError(date, 'Please select a date (must be today or later).');
                isValid = false;
            } else {
                showValid(date);
            }

            // Validate Time
            if (!time.value) {
                showError(time, 'Please select a time.');
                isValid = false;
            } else {
                showValid(time);
            }

            if (!isValid) {
                // Scroll to first error
                const firstError = document.querySelector('.is-invalid');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstError.focus();
                }
                return;
            }

            // Prepare data
            const bookingData = {
                name: name.value.trim(),
                email: email.value.trim(),
                phone: phone.value.trim(),
                guests: parseInt(guests.value),
                date: date.value,
                time: time.value,
                requests: requests ? requests.value.trim() : ''
            };

            // Show loading state
            submitBooking.disabled = true;
            submitBooking.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

            // Send to backend API
            fetch('/api/reservations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData)
            })
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                if (data.success) {
                    // Show success message
                    document.getElementById('bookingSuccess').classList.remove('d-none');
                    document.getElementById('bookingError').classList.add('d-none');
                    document.getElementById('reservationFormContainer').classList.add('d-none');
                    document.getElementById('bookAnother').classList.remove('d-none');

                    // Scroll to success message
                    document.getElementById('bookingSuccess').scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    throw new Error(data.message || 'Booking failed');
                }
            })
            .catch(function (error) {
                console.error('Booking error:', error);
                document.getElementById('bookingError').classList.remove('d-none');
                document.getElementById('errorMessage').textContent = error.message || 'Please try again or call us directly.';

                // Reset button
                submitBooking.disabled = false;
                submitBooking.innerHTML = '<i class="fas fa-calendar-check"></i> Confirm Reservation';
            });
        });

        // New booking button
        const newBookingBtn = document.getElementById('newBookingBtn');
        if (newBookingBtn) {
            newBookingBtn.addEventListener('click', function () {
                document.getElementById('bookingSuccess').classList.add('d-none');
                document.getElementById('bookAnother').classList.add('d-none');
                document.getElementById('reservationFormContainer').classList.remove('d-none');

                // Reset all fields
                const fields = ['fullName', 'email', 'phone', 'guests', 'date', 'time', 'requests'];
                fields.forEach(function (id) {
                    const el = document.getElementById(id);
                    if (el) {
                        el.value = '';
                        clearValidation(el);
                    }
                });

                submitBooking.disabled = false;
                submitBooking.innerHTML = '<i class="fas fa-calendar-check"></i> Confirm Reservation';
            });
        }
    }

    // =====================
    // 6. CONTACT FORM SUBMISSION
    // =====================
    const submitContact = document.getElementById('submitContact');
    if (submitContact) {
        submitContact.addEventListener('click', function () {
            const name = document.getElementById('contactName');
            const email = document.getElementById('contactEmail');
            const subject = document.getElementById('contactSubject');
            const message = document.getElementById('contactMessage');

            let isValid = true;

            if (!name.value.trim() || name.value.trim().length < 2) {
                showError(name, 'Please enter your name.');
                isValid = false;
            } else { showValid(name); }

            if (!validateEmail(email.value.trim())) {
                showError(email, 'Please enter a valid email address.');
                isValid = false;
            } else { showValid(email); }

            if (!subject.value.trim() || subject.value.trim().length < 3) {
                showError(subject, 'Please enter a subject.');
                isValid = false;
            } else { showValid(subject); }

            if (!message.value.trim() || message.value.trim().length < 10) {
                showError(message, 'Please enter a message (at least 10 characters).');
                isValid = false;
            } else { showValid(message); }

            if (!isValid) {
                const firstError = document.querySelector('.is-invalid');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstError.focus();
                }
                return;
            }

            const contactData = {
                name: name.value.trim(),
                email: email.value.trim(),
                subject: subject.value.trim(),
                message: message.value.trim()
            };

            submitContact.disabled = true;
            submitContact.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

            fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contactData)
            })
            .then(function (response) { return response.json(); })
            .then(function (data) {
                if (data.success) {
                    document.getElementById('contactSuccess').classList.remove('d-none');
                    document.getElementById('contactError').classList.add('d-none');
                    document.getElementById('contactFormContainer').classList.add('d-none');
                    document.getElementById('contactSuccess').scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    throw new Error(data.message || 'Failed to send');
                }
            })
            .catch(function (error) {
                console.error('Contact error:', error);
                document.getElementById('contactError').classList.remove('d-none');
                submitContact.disabled = false;
                submitContact.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
            });
        });
    }

    // =====================
    // 7. MENU DIETARY FILTERS
    // =====================
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (filterBtns.length > 0) {
        filterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                // Update active state
                filterBtns.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');
                const items = document.querySelectorAll('[data-dietary]');

                items.forEach(function (item) {
                    if (filter === 'all') {
                        item.style.display = '';
                    } else {
                        const dietary = item.getAttribute('data-dietary');
                        if (dietary && dietary.includes(filter)) {
                            item.style.display = '';
                        } else {
                            item.style.display = 'none';
                        }
                    }
                });
            });
        });
    }

    // =====================
    // 8. SMOOTH SCROLL FOR ANCHOR LINKS
    // =====================
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // =====================
    // 9. CLOSE MOBILE NAV ON LINK CLICK
    // =====================
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const navCollapse = document.querySelector('.navbar-collapse');
    navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            if (navCollapse && navCollapse.classList.contains('show')) {
                var bsCollapse = new bootstrap.Collapse(navCollapse, { toggle: true });
            }
        });
    });

});
