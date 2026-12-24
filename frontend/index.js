
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";


// ==========================================
// 1. USER DATA
// ==========================================

const users = [
    {
        name: "John Doe",
        gender: "Male",
        image: "john.png"
    },
    {
        name: "Jane Doe",
        gender: "Female",
        image: "jane.png"
    }
];

let curId = 0;

const card = document.getElementById("profile-card");


// ==========================================
// 2. PROFILE FUNCTIONS
// ==========================================

function displayUser(user) {

    document.getElementById("user-image").src = user.image;
    document.getElementById("user-name").textContent = user.name;
    document.getElementById("user-gender").textContent = user.gender;

    card.classList.remove("scanning");

    // Restart scanner animation
    void card.offsetWidth;

    card.classList.add("scanning");
}

window.toggleUser = function () {

    curId = 1 - curId;

    displayUser(users[curId]);

};


// ==========================================
// 3. RANDOM USER
// ==========================================

window.randomUser = async function () {

    const button = document.querySelector(".secondary-button");

    button.disabled = true;
    button.textContent = "Loading...";

    try {

        const response = await fetch(
            "https://randomuser.me/api/"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch user");
        }

        const data = await response.json();

        const person = data.results[0];

        displayUser({

            name:
                person.name.first + " " +
                person.name.last,

            gender: person.gender,

            image: person.picture.large

        });

    } catch (error) {

        console.error(error);

        alert("Unable to load random user. Please try again.");

    } finally {

        button.disabled = false;
        button.textContent = "✦ Random User";

    }

};


// ==========================================
// 4. THREE.JS SCENE
// ==========================================

const canvas = document.getElementById("universe");

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    150
);

camera.position.set(0, 0, 16);

const renderer = new THREE.WebGLRenderer({

    canvas: canvas,

    alpha: true,

    antialias: true,

    powerPreference: "high-performance"

});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.75)
);

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.outputColorSpace = THREE.SRGBColorSpace;


// ==========================================
// 5. INFINITY PORTAL GROUP
// ==========================================

const portal = new THREE.Group();

scene.add(portal);

// Make the portal large enough to surround
// the central profile card.
portal.scale.set(1.55, 1.55, 1.55);
portal.position.set(0, 0.2, -1.5);


// ==========================================
// 6. INFINITY CURVE
// ==========================================

// A smooth 3D lemniscate.
// The Z axis creates the over-under crossover.

class InfinityCurve extends THREE.Curve {

    getPoint(t) {

        const angle = t * Math.PI * 2;

        const sin = Math.sin(angle);
        const cos = Math.cos(angle);

        const denominator = 1 + sin * sin;

        const x = 5.5 * cos / denominator;

        const y = 5.5 * sin * cos / denominator;

        // Different depth at the crossing
        const z = 1.15 * sin;

        return new THREE.Vector3(x, y, z);

    }

}

const infinityCurve = new InfinityCurve();


// ==========================================
// 7. NEON COLOR GRADIENT
// ==========================================

const colors = [

    new THREE.Color("#00E5FF"),

    new THREE.Color("#247BFF"),

    new THREE.Color("#8B35FF"),

    new THREE.Color("#F000C8"),

    new THREE.Color("#15E6B0"),

    new THREE.Color("#B4FF4D"),

    new THREE.Color("#00E5FF")

];

function getGradientColor(t) {

    const position = t * (colors.length - 1);

    const index = Math.min(
        Math.floor(position),
        colors.length - 2
    );

    return colors[index].clone().lerp(
        colors[index + 1],
        position - index
    );

}


// ==========================================
// 8. CREATE THICK 3D INFINITY TUBE
// ==========================================

function createInfinityTube(radius, opacity, glow = false) {

    const segments = 1000;

    const radialSegments = 32;

    const geometry = new THREE.TubeGeometry(

        infinityCurve,

        segments,

        radius,

        radialSegments,

        true

    );

    const colorArray = [];

    const verticesPerRing = radialSegments + 1;

    for (
        let i = 0;
        i < geometry.attributes.position.count;
        i++
    ) {

        const ring = Math.floor(i / verticesPerRing);

        const t = ring / segments;

        const color = getGradientColor(t);

        colorArray.push(
            color.r,
            color.g,
            color.b
        );

    }

    geometry.setAttribute(

        "color",

        new THREE.Float32BufferAttribute(colorArray, 3)

    );

    const material = new THREE.MeshBasicMaterial({

        vertexColors: true,

        transparent: true,

        opacity: opacity,

        blending: THREE.AdditiveBlending,

        depthWrite: false,

        side: THREE.DoubleSide

    });

    const tube = new THREE.Mesh(geometry, material);

    portal.add(tube);

    return tube;

}


// ==========================================
// 9. MULTIPLE NEON LAYERS
// ==========================================

// Wide outer glow

createInfinityTube(0.65, 0.045, true);

// Secondary glow

createInfinityTube(0.43, 0.09, true);

// Main luminous body

createInfinityTube(0.27, 0.35);

// Bright central surface

createInfinityTube(0.19, 0.95);


// ==========================================
// 10. REFLECTIVE ENERGY TRAILS
// ==========================================

function createEnergyTrail(radius, color, opacity) {

    const material = new THREE.MeshBasicMaterial({

        color: color,

        transparent: true,

        opacity: opacity,

        blending: THREE.AdditiveBlending,

        depthWrite: false

    });

    const geometry = new THREE.TubeGeometry(

        infinityCurve,

        1000,

        radius,

        8,

        true

    );

    const trail = new THREE.Mesh(geometry, material);

    portal.add(trail);

    return trail;

}

createEnergyTrail(0.035, "#ffffff", 0.5);

createEnergyTrail(0.045, "#22d3ee", 0.22);


// ==========================================
// 11. ORBITING ENERGY PARTICLES
// ==========================================

const energyCount = 650;

const energyPositions = new Float32Array(
    energyCount * 3
);

const energyColors = new Float32Array(
    energyCount * 3
);

for (let i = 0; i < energyCount; i++) {

    const t = i / energyCount;

    const point = infinityCurve.getPoint(t);

    energyPositions[i * 3] = point.x;

    energyPositions[i * 3 + 1] = point.y;

    energyPositions[i * 3 + 2] = point.z;

    const color = getGradientColor(t);

    energyColors[i * 3] = color.r;
    energyColors[i * 3 + 1] = color.g;
    energyColors[i * 3 + 2] = color.b;

}

const energyGeometry = new THREE.BufferGeometry();

energyGeometry.setAttribute(

    "position",

    new THREE.BufferAttribute(energyPositions, 3)

);

energyGeometry.setAttribute(

    "color",

    new THREE.BufferAttribute(energyColors, 3)

);

const energyMaterial = new THREE.PointsMaterial({

    size: 0.055,

    vertexColors: true,

    transparent: true,

    opacity: 1,

    blending: THREE.AdditiveBlending,

    depthWrite: false

});

const energyParticles = new THREE.Points(

    energyGeometry,

    energyMaterial

);

portal.add(energyParticles);


// ==========================================
// 12. GALAXY STAR FIELD
// ==========================================

const starCount = window.innerWidth < 700 ? 800 : 1300;

const starPositions = new Float32Array(starCount * 3);

const starSizes = [];

for (let i = 0; i < starCount; i++) {

    starPositions[i * 3] =
        (Math.random() - 0.5) * 32;

    starPositions[i * 3 + 1] =
        (Math.random() - 0.5) * 20;

    starPositions[i * 3 + 2] =
        (Math.random() - 0.5) * 18;

    starSizes.push(Math.random());

}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(

    "position",

    new THREE.BufferAttribute(starPositions, 3)

);

const starMaterial = new THREE.PointsMaterial({

    color: "#9BBEFF",

    size: 0.045,

    transparent: true,

    opacity: 0.85,

    blending: THREE.AdditiveBlending,

    depthWrite: false

});

const stars = new THREE.Points(
    starGeometry,
    starMaterial
);

scene.add(stars);


// ==========================================
// 13. FLOATING DUST PARTICLES
// ==========================================

const dustCount = 350;

const dustPositions = new Float32Array(dustCount * 3);

for (let i = 0; i < dustCount; i++) {

    dustPositions[i * 3] =
        (Math.random() - 0.5) * 25;

    dustPositions[i * 3 + 1] =
        (Math.random() - 0.5) * 16;

    dustPositions[i * 3 + 2] =
        (Math.random() - 0.5) * 10;

}

const dustGeometry = new THREE.BufferGeometry();

dustGeometry.setAttribute(

    "position",

    new THREE.BufferAttribute(dustPositions, 3)

);

const dustMaterial = new THREE.PointsMaterial({

    color: "#B98AFF",

    size: 0.035,

    transparent: true,

    opacity: 0.65,

    blending: THREE.AdditiveBlending,

    depthWrite: false

});

const dust = new THREE.Points(
    dustGeometry,
    dustMaterial
);

scene.add(dust);


// ==========================================
// 14. AMBIENT LIGHTING
// ==========================================

scene.add(

    new THREE.AmbientLight(
        0xffffff,
        1.2
    )

);

const cyanLight = new THREE.PointLight(
    0x00dfff,
    40,
    30
);

cyanLight.position.set(-5, 3, 4);

scene.add(cyanLight);


const purpleLight = new THREE.PointLight(
    0x9b35ff,
    40,
    30
);

purpleLight.position.set(5, -3, 4);

scene.add(purpleLight);


// ==========================================
// 15. MOUSE INTERACTION
// ==========================================

let mouseX = 0;
let mouseY = 0;

let targetX = 0;
let targetY = 0;

window.addEventListener("mousemove", function(event) {

    targetX =
        (event.clientX / window.innerWidth - 0.5) * 2;

    targetY =
        (event.clientY / window.innerHeight - 0.5) * 2;

});


// ==========================================
// 16. ANIMATION LOOP
// ==========================================

const clock = new THREE.Clock();

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    mouseX += (targetX - mouseX) * 0.035;

    mouseY += (targetY - mouseY) * 0.035;

    if (!reducedMotion) {

        // Continuous 3D rotation
portal.rotation.y =
    time * 0.22 + mouseX * 0.18;

portal.rotation.x =
    Math.sin(time * 0.35) * 0.18
    - mouseY * 0.15;

        portal.rotation.z =
            Math.sin(time * 0.15) * 0.035;

        // Floating portal

        portal.position.y =
            0.1 + Math.sin(time * 0.45) * 0.16;

        // Floating energy particles

        energyParticles.rotation.z =
            time * 0.025;

        // Galaxy movement

        stars.rotation.z =
            time * 0.003;
            stars.rotation.y = time * 0.002;
stars.rotation.x = time * 0.001;

        stars.position.x =
            mouseX * 0.45;

        stars.position.y =
            -mouseY * 0.3;

        // Dust movement

        dust.rotation.y =
            time * 0.008;

        dust.position.x =
            mouseX * 0.8;

        dust.position.y =
            -mouseY * 0.5;

        // Slowly changing lights

        cyanLight.intensity =
            35 + Math.sin(time * 1.2) * 8;

        purpleLight.intensity =
            35 + Math.cos(time * 1.2) * 8;

    }

    renderer.render(scene, camera);

}

animate();


// ==========================================
// 17. RESPONSIVE RESIZING
// ==========================================

window.addEventListener("resize", function() {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.75)
    );

});


// ==========================================
// 18. MAGNETIC PROFILE CARD
// ==========================================

const cardWrapper =
    document.getElementById("card-wrapper");

cardWrapper.addEventListener("mousemove", function(event) {

    if (window.matchMedia("(hover: none)").matches) {
        return;
    }

    const rect = cardWrapper.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const rotateY =
        ((x / rect.width) - 0.5) * 12;

    const rotateX =
        ((y / rect.height) - 0.5) * -12;

    card.style.animation = "none";

    card.style.transform =
        `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

});

cardWrapper.addEventListener("mouseleave", function() {

    card.style.transform = "";

    card.style.animation = "";

});


// ==========================================
// 19. CUSTOM CURSOR
// ==========================================

const cursorDot =
    document.querySelector(".cursor-dot");

const cursorRing =
    document.querySelector(".cursor-ring");

let cursorX = 0;
let cursorY = 0;

let ringX = 0;
let ringY = 0;

window.addEventListener("mousemove", function(event) {

    cursorX = event.clientX;
    cursorY = event.clientY;

    cursorDot.style.left = cursorX + "px";
    cursorDot.style.top = cursorY + "px";

});

function animateCursor() {

    ringX += (cursorX - ringX) * 0.18;

    ringY += (cursorY - ringY) * 0.18;

    cursorRing.style.left = ringX + "px";

    cursorRing.style.top = ringY + "px";

    requestAnimationFrame(animateCursor);

}

animateCursor();

document.querySelectorAll("button, a").forEach(function(element) {

    element.addEventListener("mouseenter", function() {

        cursorRing.classList.add("hovering");

    });

    element.addEventListener("mouseleave", function() {

        cursorRing.classList.remove("hovering");

    });

});


// ==========================================
// 20. INITIALIZE HOMEPAGE
// ==========================================

displayUser(users[curId]);

console.log(
    "BeingInfinity 3D Galaxy Portal initialized!"
);

// ==========================================
// 21. BEINGINFINITY VOICE COMPANION
// ==========================================

const voiceButton = document.getElementById("voice-button");
const voiceStatus = document.getElementById("voice-status");

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (!SpeechRecognition) {

    voiceButton.disabled = true;

    voiceStatus.textContent =
        "Voice recognition is not supported in this browser.";

} else {

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    let isListening = false;

    voiceButton.addEventListener("click", function () {

        if (isListening) {
            recognition.stop();
            return;
        }

        try {
            recognition.start();
        } catch (error) {
            voiceStatus.textContent =
                "Please wait and try again.";
        }

    });


    recognition.onstart = function () {

        isListening = true;

        voiceButton.classList.add("listening");

        voiceStatus.textContent =
            "Listening... Speak your command";

    };


    recognition.onresult = function (event) {

        const command =
            event.results[0][0].transcript.toLowerCase().trim();

        voiceStatus.textContent =
            "You said: " + command;

        handleVoiceCommand(command);

    };


    recognition.onerror = function (event) {

        voiceStatus.textContent =
            event.error === "not-allowed"
                ? "Microphone permission denied."
                : "Could not recognize voice. Try again.";

    };


    recognition.onend = function () {

        isListening = false;

        voiceButton.classList.remove("listening");

    };


    function handleVoiceCommand(command) {

        if (
            command.includes("next user") ||
            command.includes("toggle user") ||
            command.includes("change user")
        ) {

            window.toggleUser();

            voiceStatus.textContent =
                "Switched profile successfully!";

        }

        else if (
            command.includes("random user") ||
            command.includes("show random")
        ) {

            window.randomUser();

            voiceStatus.textContent =
                "Getting a random user...";

        }

        else if (command.includes("go home") ||
                 command.includes("home page")) {

            window.location.href = "/";

        }

        else if (command.includes("ask gemini")) {

            window.location.href = "ask-gemini.html";

        }

        else if (command.includes("codeforces")) {

            window.location.href = "codeforces-stats.html";

        }

        else if (command.includes("leetcode")) {

            window.location.href = "leetcode-stats.html";

        }

        else if (command.includes("quip")) {

            window.location.href = "quip-posts.html";

        }

        else if (
            command.includes("manage users") ||
            command.includes("user management")
        ) {

            window.location.href = "manage-users.html";

        }

        else {

            voiceStatus.textContent =
                "Command not recognized. Please try a supported command.";

        }

    }

}
