/**
 * Anmol Kumar — Portfolio Interactive Logic
 * Features: Three.js 3D Background, 3D Hover Tilt Physics, Dynamic Typewriter, Interactive CLI Terminal, Live Contact Form
 */

// ==========================================================================
// 1. Subtle 3D WebGL Background (Three.js)
// ==========================================================================
let scene, camera, renderer;
let techCore, innerCore, ring1, ring2, stars;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

function init3DBackground() {
    const canvas = document.getElementById('bg3DCanvas');
    if (!canvas || typeof THREE === 'undefined') return;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 7;

    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Outer Geometric Polyhedron
    const coreGeo = new THREE.IcosahedronGeometry(2.2, 1);
    const coreMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.25
    });
    techCore = new THREE.Mesh(coreGeo, coreMat);
    techCore.position.x = 2.2; // Aligned with the right-side photo
    scene.add(techCore);

    // Inner Glowing Core Points
    const innerGeo = new THREE.IcosahedronGeometry(1.4, 2);
    const innerMat = new THREE.PointsMaterial({
        color: 0xa855f7,
        size: 0.04,
        transparent: true,
        opacity: 0.55
    });
    innerCore = new THREE.Points(innerGeo, innerMat);
    innerCore.position.x = 2.2;
    scene.add(innerCore);

    // Orbiting Rings
    const ringGeo1 = new THREE.TorusGeometry(3.5, 0.02, 16, 100);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.25 });
    ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.position.x = 2.2;
    ring1.rotation.x = Math.PI / 3;
    scene.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(4.0, 0.015, 16, 100);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.2 });
    ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.position.x = 2.2;
    ring2.rotation.y = Math.PI / 4;
    scene.add(ring2);

    // Depth Starfield
    const starCount = 600;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
        starPos[i] = (Math.random() - 0.5) * 40;
        starPos[i + 1] = (Math.random() - 0.5) * 40;
        starPos[i + 2] = (Math.random() - 0.5) * 30;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.025,
        transparent: true,
        opacity: 0.4
    });
    stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Resize Handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Mouse Tracking Parallax
    window.addEventListener('mousemove', (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    animate3D();
}

function animate3D() {
    requestAnimationFrame(animate3D);

    const time = performance.now() * 0.001;

    // Smooth Lerp
    mouseX += (targetX - mouseX) * 0.03;
    mouseY += (targetY - mouseY) * 0.03;

    if (techCore) {
        techCore.rotation.x = time * 0.25 + mouseY * 0.4;
        techCore.rotation.y = time * 0.35 + mouseX * 0.4;
        techCore.position.y = Math.sin(time * 1.2) * 0.12;
    }

    if (innerCore) {
        innerCore.rotation.x = -time * 0.35;
        innerCore.rotation.y = -time * 0.25;
        innerCore.position.y = techCore.position.y;
    }

    if (ring1) {
        ring1.rotation.z = time * 0.2;
        ring1.rotation.x = Math.PI / 3 + mouseY * 0.2;
        ring1.position.y = techCore.position.y;
    }

    if (ring2) {
        ring2.rotation.z = -time * 0.15;
        ring2.rotation.y = Math.PI / 4 + mouseX * 0.2;
        ring2.position.y = techCore.position.y;
    }

    if (stars) {
        stars.rotation.y = time * 0.01;
    }

    camera.position.x = mouseX * 0.5;
    camera.position.y = -mouseY * 0.5;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}

// ==========================================================================
// 2. Interactive 3D Tilt Physics on Photo Hover
// ==========================================================================
function initPhotoTilt() {
    const photoCard = document.getElementById('heroPhotoCard');
    const photoFrame = photoCard ? photoCard.querySelector('.photo-frame') : null;

    if (!photoCard || !photoFrame) return;

    photoCard.addEventListener('mousemove', (e) => {
        const rect = photoCard.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const tiltX = ((y - centerY) / centerY) * -20;
        const tiltY = ((x - centerX) / centerX) * 20;

        photoFrame.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateZ(24px) scale(1.05)`;
        photoFrame.style.boxShadow = `${-tiltY * 1.2}px ${tiltX * 1.2}px 35px rgba(56, 189, 248, 0.4), 0 20px 40px rgba(0, 0, 0, 0.7)`;
    });

    photoCard.addEventListener('mouseleave', () => {
        photoFrame.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0) scale(1)';
        photoFrame.style.boxShadow = '0 0 30px rgba(56, 189, 248, 0.25), 0 20px 40px rgba(0, 0, 0, 0.6)';
    });
}

// ==========================================================================
// 3. Dynamic Skills Typewriter
// ==========================================================================
const skillsList = [
    "DSA in Java",
    "Python",
    "Full-Stack MERN Developer",
    "Passionate about Data Science and Machine Learning"
];

let skillIdx = 0;
let charIdx = 0;
let isDeleting = false;
let typeSpeed = 90;

function runTypewriter() {
    const el = document.getElementById('typewriter');
    if (!el) return;

    const currentSkill = skillsList[skillIdx];

    if (isDeleting) {
        el.innerText = currentSkill.substring(0, charIdx - 1);
        charIdx--;
        typeSpeed = 45;
    } else {
        el.innerText = currentSkill.substring(0, charIdx + 1);
        charIdx++;
        typeSpeed = 85;
    }

    if (!isDeleting && charIdx === currentSkill.length) {
        isDeleting = true;
        typeSpeed = 1900; // Pause at full word
    } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        skillIdx = (skillIdx + 1) % skillsList.length;
        typeSpeed = 350;
    }

    setTimeout(runTypewriter, typeSpeed);
}

// ==========================================================================
// 4. Interactive Developer Terminal
// ==========================================================================
const terminalBody = document.getElementById('terminalBody');
const termInput = document.getElementById('termInput');

const terminalCommands = {
    'help': `Available Commands:
  • <span class="term-cmd">about</span>      : Background, degree & specialization
  • <span class="term-cmd">skills</span>     : Complete technical stack & languages
  • <span class="term-cmd">projects</span>   : Summary of BAZZAR and Quantum Sentinel AI
  • <span class="term-cmd">education</span>  : JSSATE Noida & schooling scores
  • <span class="term-cmd">contact</span>    : Direct email, phone, and social handles
  • <span class="term-cmd">clear</span>      : Clear terminal output`,

    'about': `• Name: Anmol Kumar
• Education: Bachelor of Technology in Information Technology @ JSS Academy of Technical Education, Noida
• Core Focus: Data Science, Machine Learning, Full-Stack MERN, and Java DSA
• Target Roles: SDE / Full-Stack / Backend Engineering Roles`,

    'skills': `• Languages: Java (DSA), Python, JavaScript (ES6+)
• ML & Vision: Data Science, Machine Learning, OpenCV
• Frontend : React.js, Redux Toolkit, Tailwind CSS, HTML5, CSS3
• Backend  : Node.js, Express.js, REST APIs, JWT Auth
• Database : MongoDB, SQLite
• Tools    : Git, GitHub, Razorpay, Cloudinary, Render, Postman, VS Code`,

    'projects': `1. BAZZAR (Full-Stack MERN E-Commerce)
   -> Features: 15+ REST APIs, JWT auth, Razorpay payments, Cloudinary CDN, Redux Toolkit
2. Quantum Sentinel AI (Face Recognition & Intruder Alarm)
   -> Features: 30 FPS OpenCV tracking, histogram normalization, SQLite logs, hardware siren`,

    'education': `1. JSS Academy of Technical Education (JSSATE), Noida
   -> Bachelor of Technology in Information Technology (2023 - 2027)
2. Patna Convent School
   -> Class XII (Science Stream — PCM)
3. BD Public School
   -> Class X`,

    'contact': `• Email   : anmolkumarshukla07@gmail.com
• Phone   : +91 7903634292
• LinkedIn: linkedin.com/in/anmolkumar1006
• GitHub  : github.com/Anmolshukla7
• LeetCode: leetcode.com/u/Anmolkumarshukla07`,

    'whoami': 'guest@recruiter',
    'date': new Date().toUTCString()
};

function executeTermCmd(cmd) {
    const raw = cmd.trim().toLowerCase();

    // Echo command
    const promptLine = document.createElement('div');
    promptLine.className = 'term-line';
    promptLine.innerHTML = `<span class="term-prompt">anmol@dev:~$</span> ${cmd}`;
    terminalBody.appendChild(promptLine);

    if (raw === 'clear') {
        terminalBody.innerHTML = '';
        return;
    }

    const output = terminalCommands[raw] || `command not found: '${raw}'. Type <span class="term-cmd">'help'</span> for available commands.`;
    const respLine = document.createElement('div');
    respLine.className = 'term-line';
    respLine.innerHTML = output.replace(/\n/g, '<br>');
    terminalBody.appendChild(respLine);

    terminalBody.scrollTop = terminalBody.scrollHeight;
}

if (termInput) {
    termInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const val = termInput.value.trim();
            if (val) {
                executeTermCmd(val);
                termInput.value = '';
            }
        }
    });
}

// ==========================================================================
// 5. Working Contact Form Dispatcher (AJAX with direct mailto fallback)
// ==========================================================================
async function handleContactSubmission(e) {
    e.preventDefault();

    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const message = document.getElementById('userMessage').value.trim();
    const sendBtn = document.getElementById('sendBtn');
    const formStatus = document.getElementById('formStatus');

    if (!name || !email || !message) return;

    sendBtn.disabled = true;
    sendBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Sending message...';
    formStatus.innerHTML = '<span class="text-sky">Sending your message...</span>';

    try {
        const response = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                access_key: "f768b4ad-b789-4ba6-8686-353d2d9ec9a5",
                name: name,
                email: email,
                message: message,
                subject: `Portfolio Message from ${name}`
            })
        });

        const data = await response.json();

        if (response.ok || data.success) {
            formStatus.innerHTML = `
                <div style="background: rgba(52, 211, 153, 0.1); border: 1px solid #34d399; padding: 12px; border-radius: 6px; color: #34d399;">
                    <strong>Message sent successfully!</strong><br>
                    Thank you, ${name}. I will get back to you at ${email} shortly.
                </div>
            `;
            document.getElementById('contactForm').reset();
        } else {
            triggerMailFallback(name, email, message, formStatus);
        }
    } catch (err) {
        triggerMailFallback(name, email, message, formStatus);
    } finally {
        sendBtn.disabled = false;
        sendBtn.innerHTML = '<i class="fa-regular fa-paper-plane"></i> Send Message';
    }
}

function triggerMailFallback(name, email, message, statusEl) {
    statusEl.innerHTML = `
        <div style="background: rgba(56, 189, 248, 0.1); border: 1px solid #38bdf8; padding: 12px; border-radius: 6px; color: #38bdf8;">
            Opening your email client to send to <strong>anmolkumarshukla07@gmail.com</strong>...
        </div>
    `;
    setTimeout(() => {
        window.location.href = `mailto:anmolkumarshukla07@gmail.com?subject=Opportunity from ${encodeURIComponent(name)}&body=${encodeURIComponent("From: " + name + " (" + email + ")\n\n" + message)}`;
    }, 1000);
}

// ==========================================================================
// 6. Mobile Navigation Menu Toggle
// ==========================================================================
const mobileToggle = document.getElementById('mobileToggle');
const navMenu = document.getElementById('navMenu');

if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => navMenu.classList.remove('active'));
    });
}

// ==========================================================================
// 7. Initialize Everything on DOM Load
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    init3DBackground();
    initPhotoTilt();
    runTypewriter();
});
