/* =====================================================
   MOHAMMED DANISH AMBER — Cybersecurity Portfolio
   Interactive App Logic: Canvas, Terminal Simulator, Counters
   ===================================================== */

(function () {
  'use strict';

  /* -------------------------------------------------------
     1. CYBER PARTICLE CANVAS BACKDROP
  ------------------------------------------------------- */
  const canvas = document.getElementById('cyber-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, nodes = [], mouse = { x: -9999, y: -9999 };

    const NODE_COUNT = 70;
    const MAX_DIST    = 130;
    const NODE_SPEED  = 0.3;
    const NODE_RADIUS = 1.6;
    const LINE_COLOR  = '255, 31, 31';
    const NODE_COLOR  = '255, 60, 60';

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function createNode() {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * NODE_SPEED,
        vy: (Math.random() - 0.5) * NODE_SPEED,
        r: Math.random() * NODE_RADIUS + 0.6,
      };
    }

    function initNodes() {
      nodes = [];
      for (let i = 0; i < NODE_COUNT; i++) nodes.push(createNode());
    }

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);

      // Update positions & draw connections
      nodes.forEach(n => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;

        // Mouse repulsion
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 110) {
          n.vx += (dx / d) * 0.3;
          n.vy += (dy / d) * 0.3;
        }

        // Speed limit
        const speed = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
        if (speed > NODE_SPEED * 2.5) {
          n.vx = (n.vx / speed) * NODE_SPEED * 2.5;
          n.vy = (n.vy / speed) * NODE_SPEED * 2.5;
        }
      });

      // Draw lines
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.25;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(${LINE_COLOR}, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${NODE_COLOR}, 0.65)`;
        ctx.fill();
      });

      requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', () => { resize(); initNodes(); });
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('touchmove', e => {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }, { passive: true });

    resize();
    initNodes();
    drawFrame();
  }

  /* -------------------------------------------------------
     2. NAVIGATION — SCROLL STATE + ACTIVE LINKS + MOBILE MENU
  ------------------------------------------------------- */
  const nav = document.querySelector('.nav');
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileMenu = document.querySelector('.nav-mobile-menu');

  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
  }

  // Highlight active nav link on scroll
  const sections = document.querySelectorAll('section, header');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      if (window.scrollY >= top && window.scrollY < top + height) {
        current = sec.getAttribute('id') || '';
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href && href === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  /* -------------------------------------------------------
     3. SCROLL REVEAL — INTERSECTION OBSERVER
  ------------------------------------------------------- */
  const observerOpts = { threshold: 0.1 };

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOpts);

  document.querySelectorAll('.fade-up').forEach(el => revealObserver.observe(el));

  /* -------------------------------------------------------
     4. ANIMATED STAT COUNTERS
  ------------------------------------------------------- */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target || el.textContent.replace(/\D/g, ''));
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1500;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = target * eased;

      el.textContent = prefix + (Number.isInteger(target)
        ? Math.round(current)
        : current.toFixed(0)) + suffix;

      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-counter]').forEach(el => counterObserver.observe(el));

  /* -------------------------------------------------------
     5. HERO PROFILE DASHBOARD LOADER
  ------------------------------------------------------- */
  function initDashboard() {
    const scoreEl = document.querySelector('.bas-score-number');
    const ring = document.querySelector('.score-ring-fill');
    if (!scoreEl) return;

    let val = 0;
    const target = 98; // Security profile posture score

    const t = setInterval(() => {
      val++;
      scoreEl.textContent = val + '%';
      if (ring) {
        const pct = (val / 100) * 251.2; // 2 * PI * r = 251.2
        ring.style.strokeDashoffset = 251.2 - pct;
      }
      if (val >= target) clearInterval(t);
    }, 15);

    // Populate active findings/threat levels
    const vulnEl = document.getElementById('dash-vulns');
    if (vulnEl) {
      let vVal = 0;
      const vTarget = 16; // years of experience represented as critical attack pathways neutralized
      const vt = setInterval(() => {
        vVal++;
        vulnEl.textContent = vVal;
        if (vVal >= vTarget) clearInterval(vt);
      }, 70);
    }
  }

  const dashEl = document.querySelector('.bas-dashboard');
  if (dashEl) {
    const dashObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        initDashboard();
        dashObserver.disconnect();
      }
    }, { threshold: 0.3 });
    dashObserver.observe(dashEl);
  }

  /* -------------------------------------------------------
     6. CYBER COMMAND TERMINAL SKILLS SIMULATOR
  ------------------------------------------------------- */
  const skillsData = {
    hacking: `
<div class="term-output">> EXTRACTING OFFENSIVE SECURITY CAPABILITIES...</div>
<div class="term-output">---------------------------------------------------------</div>
<div class="term-grid">
  <div class="term-item">
    <span class="term-item-title">Red Teaming & Adversary Emulation</span>
    <span class="term-item-desc">Executing full-scope attack cycles modeling APT techniques and MITRE ATT&CK frameworks.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Vulnerability Assessment & Pen Testing</span>
    <span class="term-item-desc">Manual and automated testing of Web, API, Mobile, Thick Client, and Infrastructure architectures.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Breach & Attack Simulation (BAS)</span>
    <span class="term-item-desc">Designing, executing, and automating adversarial scenarios to validate EDR, SIEM, and SOC rules.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Threat Hunting & Intelligence</span>
    <span class="term-item-desc">Conducting active OSINT research, discovering indicators of compromise (IOCs), and analyzing logs.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Malware Analysis & Payload Design</span>
    <span class="term-item-desc">Static and dynamic analysis of malicious binaries, payload design, and sandbox evasion testing.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Secure Code Review</span>
    <span class="term-item-desc">Reviewing application source code manually and implementing SAST/DAST automation tools.</span>
  </div>
</div>
<div class="term-output">> SUCCESS: 6 ADVERSARIAL DOMAINS VALIDATED.</div>
    `,
    tools: `
<div class="term-output">> ENUMERATING PREFERRED ARMAMENT & TOOLKITS...</div>
<div class="term-output">---------------------------------------------------------</div>
<div class="term-grid">
  <div class="term-item">
    <span class="term-item-title">Exploitation Frameworks</span>
    <span class="term-item-desc">Metasploit, Burp Suite Professional, BeEF, Meterpreter, Cobalt Strike.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Reconnaissance & OSINT</span>
    <span class="term-item-desc">Nmap, Maltego, Shodan, Subfinder, Dirbuster, Wireshark, ZAP Proxy.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Vulnerability Scanners</span>
    <span class="term-item-desc">Qualys Guard, Nessus Pro/Home, Accunetix Web Scanner, Nexpose.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Enterprise Risk Posture</span>
    <span class="term-item-desc">Tenable.IO, Tenable Lumin, ThreatConnect SIEM integration.</span>
  </div>
</div>
<div class="term-output">> SUCCESS: ALL TARGET UTILITIES CONFIGURED AND READY.</div>
    `,
    sysops: `
<div class="term-output">> INITIATING OS & PLATFORM METRICS AUDIT...</div>
<div class="term-output">---------------------------------------------------------</div>
<div class="term-grid">
  <div class="term-item">
    <span class="term-item-title">Security & Pentest OS</span>
    <span class="term-item-desc">Kali Linux, Backtrack, Parrot OS, Blackbox Security, Cyberhawk.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Enterprise Platforms</span>
    <span class="term-item-desc">Red Hat Enterprise Linux (RHCE), Ubuntu Server, UNIX, macOS, Windows Server.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Virtualization & Cloud</span>
    <span class="term-item-desc">Proxmox VE, Ubuntu MicroCloud, Cloud Security Alliance (CCSK), AWS, Azure Cloud Controls.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">DevSecOps & Orchestration</span>
    <span class="term-item-desc">Docker Containers, Kubernetes (K8s), Red Hat OpenShift, CI/CD secure pipeline builds.</span>
  </div>
</div>
<div class="term-output">> SUCCESS: INFRASTRUCTURE CONTROLS VERIFIED.</div>
    `,
    languages: `
<div class="term-output">> RETRIEVING INTERPRETER AND COMPILER METADATA...</div>
<div class="term-output">---------------------------------------------------------</div>
<div class="term-grid">
  <div class="term-item">
    <span class="term-item-title">Scripting & Automation</span>
    <span class="term-item-desc">Python (exploit creation), Bash/Shell scripting, Perl (legacy system utilities).</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Web & Application Logic</span>
    <span class="term-item-desc">PHP (backend architectures), NodeJS (modern API layers), HTML, CSS, Javascript.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Systems & Database</span>
    <span class="term-item-desc">C/C++ (low-level drivers & payloads), SQL (database architectures, MariaDB, MySQL, MongoDB).</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Legacy Enterprise Hardskills</span>
    <span class="term-item-desc">Visual Basic, Java, .NET application code assessment.</span>
  </div>
</div>
<div class="term-output">> SUCCESS: ALL SOURCE COMPILING LAYERS STABLE.</div>
    `,
    ai: `
<div class="term-output">> LOADING AI & AI-SECURITY CAPABILITY MODULE...</div>
<div class="term-output">---------------------------------------------------------</div>
<div class="term-grid">
  <div class="term-item">
    <span class="term-item-title">AI / LLM & Agent Red Teaming</span>
    <span class="term-item-desc">Adversarial testing of tool-calling agents and MCP servers: prompt injection, tool & memory poisoning, data exfiltration, denial of wallet.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Agentic Offensive Operators</span>
    <span class="term-item-desc">Building autonomous local-AI operators (OpenCode, HermesAgent, Aegis-X) that plan and execute attack chains with human-in-the-loop gating.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">AI Threat Modeling & Frameworks</span>
    <span class="term-item-desc">Mapping findings to the OWASP LLM Top 10 and MITRE ATLAS; threat modeling agentic and RAG architectures.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Evidence-Based BAS for AI</span>
    <span class="term-item-desc">Canary-proven attack simulation against AI agents (no LLM judge) — Aphasia Agentry: prove impact, then score the SOC.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Detection Engineering for AI Attacks</span>
    <span class="term-item-desc">Wazuh / SIEM rules and LLM-gateway telemetry to catch agent compromise, prompt leaks, and rogue tool calls.</span>
  </div>
  <div class="term-item">
    <span class="term-item-title">Sovereign / Local AI Labs</span>
    <span class="term-item-desc">Self-hosted LLMs (Ollama, llama.cpp) and security MCP tooling (HexStrike AI, kali-mcp) for OpSec-safe, offline operations.</span>
  </div>
</div>
<div class="term-output">> SUCCESS: 6 AI & AI-SECURITY DOMAINS VALIDATED.</div>
    `
  };

  const terminalBody = document.getElementById('terminal-text');
  const typingCommand = document.getElementById('terminal-command');
  const tabs = document.querySelectorAll('.term-tab');
  let currentActiveTab = 'hacking';
  let isTyping = false;

  function runTerminalCommand(commandKey) {
    if (isTyping) return;
    isTyping = true;

    // Set tab active state
    tabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.cmd === commandKey);
    });

    const commandStr = `show_${commandKey}`;
    typingCommand.textContent = '';
    
    // Simulate typing
    let charIdx = 0;
    const typingInterval = setInterval(() => {
      typingCommand.textContent += commandStr[charIdx];
      charIdx++;
      if (charIdx >= commandStr.length) {
        clearInterval(typingInterval);
        
        // Brief loading pause
        setTimeout(() => {
          // Output the content
          if (skillsData[commandKey]) {
            terminalBody.innerHTML = skillsData[commandKey];
          } else {
            terminalBody.innerHTML = `<div class="term-output-error">> ERROR: COMMAND NOT RECOGNIZED. TRY 'show_hacking' OR 'help'.</div>`;
          }
          // Reset input line
          typingCommand.textContent = '';
          isTyping = false;
        }, 300);
      }
    }, 45);
  }

  // Set event listeners for tabs
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const cmdKey = tab.dataset.cmd;
      if (cmdKey && cmdKey !== currentActiveTab) {
        currentActiveTab = cmdKey;
        runTerminalCommand(cmdKey);
      }
    });
  });

  // Run default tab on load when terminal is in viewport
  const terminalEl = document.querySelector('.terminal-widget');
  if (terminalEl) {
    const termObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setTimeout(() => {
          runTerminalCommand('hacking');
        }, 300);
        termObserver.disconnect();
      }
    }, { threshold: 0.3 });
    termObserver.observe(terminalEl);
  }

  /* -------------------------------------------------------
     7. CONTACT FORM TRANSMISSION ANIMATION
  ------------------------------------------------------- */
  /* -------------------------------------------------------
     7. CONTACT FORM TRANSMISSION ANIMATION WITH REAL WEB3FORMS ENDPOINT
  ------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      
      const btn = contactForm.querySelector('button[type="submit"]');
      const successEl = document.getElementById('form-success');
      const originalText = btn.textContent;

      // Extract form values
      const nameVal = document.getElementById('form-name').value;
      const emailVal = document.getElementById('form-email').value;
      const subjectVal = document.getElementById('form-subject').value;
      const messageVal = document.getElementById('form-message').value;

      // Extract hCaptcha response token
      const captchaEl = contactForm.querySelector('[name="h-captcha-response"]');
      const captchaVal = captchaEl ? captchaEl.value : '';

      // Client-side Validation: Verify hCaptcha is completed
      if (!captchaVal) {
        btn.disabled = false;
        btn.textContent = '✗ Solve Human Verification';
        btn.style.background = '#ef4444';
        btn.style.borderColor = '#ef4444';
        btn.style.boxShadow = '0 0 15px rgba(239,68,68,0.4)';
        
        if (successEl) {
          successEl.style.display = 'block';
          successEl.style.color = '#ef4444';
          successEl.style.borderColor = 'rgba(239,68,68,0.3)';
          successEl.style.background = 'rgba(239,68,68,0.06)';
          successEl.textContent = '✗ Verification Required: Please complete the "I am human" captcha check above.';
        }

        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.style.borderColor = '';
          btn.style.boxShadow = '';
          if (successEl) successEl.style.display = 'none';
        }, 4000);
        return;
      }

      // Disallow clicking twice and show loading state
      btn.disabled = true;
      btn.textContent = 'Encrypting & Transmitting Packets...';
      btn.style.borderColor = 'var(--core-red)';
      btn.style.boxShadow = 'var(--shadow-red)';

      // Prepare request payload for Web3Forms
      const payload = {
        access_key: "1f5df270-8962-4f49-98f3-62a291794f80",
        name: nameVal,
        email: emailVal,
        subject: subjectVal,
        message: messageVal,
        "h-captcha-response": captchaVal,
        from_name: "Mohammed Danish Amber Portfolio"
      };

      // Perform real transmission
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      .then(async response => {
        let res = await response.json();
        if (response.status === 200 && res.success) {
          // Success State
          btn.textContent = '✓ Packet Transmission Complete';
          btn.style.background = '#10b981';
          btn.style.borderColor = '#10b981';
          btn.style.boxShadow = '0 0 15px rgba(16,185,129,0.4)';
          
          if (successEl) {
            successEl.style.display = 'block';
            successEl.style.color = '#10b981';
            successEl.style.borderColor = 'rgba(16,185,129,0.3)';
            successEl.style.background = 'rgba(16,185,129,0.06)';
            successEl.textContent = '✓ Secure Connection Established. Message Encrypted and Sent to Danish Amber.';
          }

          setTimeout(() => {
            btn.disabled = false;
            btn.textContent = originalText;
            btn.style.background = '';
            btn.style.borderColor = '';
            btn.style.boxShadow = '';
            contactForm.reset();
            if (typeof hcaptcha !== 'undefined') {
              hcaptcha.reset();
            }
            if (successEl) successEl.style.display = 'none';
          }, 4000);
        } else {
          // Error State from Server
          throw new Error(res.message || 'Validation error');
        }
      })
      .catch(error => {
        // Fail State
        console.error('Web3Forms Error:', error);
        btn.textContent = '✗ Transmission Failed';
        btn.style.background = '#ef4444';
        btn.style.borderColor = '#ef4444';
        btn.style.boxShadow = '0 0 15px rgba(239,68,68,0.4)';
        
        if (successEl) {
          successEl.style.display = 'block';
          successEl.style.color = '#ef4444';
          successEl.style.borderColor = 'rgba(239,68,68,0.3)';
          successEl.style.background = 'rgba(239,68,68,0.06)';
          successEl.textContent = `✗ Packet Error: ${error.message || 'Network Transmission Interrupted.'}`;
        }

        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = originalText;
          btn.style.background = '';
          btn.style.borderColor = '';
          btn.style.boxShadow = '';
          if (successEl) successEl.style.display = 'none';
        }, 5000);
      });
    });
  }

  /* -------------------------------------------------------
     8. SMOOTH ANCHOR SCROLLING
  ------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile menu if open
        if (mobileMenu && mobileMenu.classList.contains('open')) {
          mobileMenu.classList.remove('open');
          hamburger && hamburger.classList.remove('open');
        }
      }
    });
  });

  /* -------------------------------------------------------
     9. GLITCH EFFECT AUTOMATION
  ------------------------------------------------------- */
  document.querySelectorAll('[data-glitch]').forEach(el => {
    el.setAttribute('data-text', el.textContent);
    el.classList.add('glitch');
  });

  /* -------------------------------------------------------
     10. PROGRESS BAR STAMP FILL (TIMELINE AND OTHER SCANNERS)
  ------------------------------------------------------- */
  const progressObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.progress-bar-fill');
        if (fill) {
          fill.style.width = fill.dataset.width || '85%';
        }
        progressObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.progress-bar-track').forEach(el => progressObserver.observe(el));

  /* -------------------------------------------------------
     11. HOMEPAGE BLOG CARDS SNIPPET LOADER
  ------------------------------------------------------- */
  const homepageBlogContainer = document.getElementById('homepage-blog-container');
  if (homepageBlogContainer) {
    const blogs = window.BLOGS_DATA || [];
    // Display the 2 most recent blogs on the homepage
    const recentBlogs = blogs.slice(0, 2);
    if (recentBlogs.length === 0) {
      homepageBlogContainer.innerHTML = `
        <div class="glass-card" style="grid-column: 1 / -1; padding: 2rem; text-align: center;">
          <h4 style="color: var(--core-red);">No Intel Feeds Found</h4>
          <p style="color: var(--steel-muted); font-size: 0.9rem;">Check connection to blogs-data.js database.</p>
        </div>
      `;
    } else {
      homepageBlogContainer.innerHTML = recentBlogs.map(post => `
        <div class="glass-card blog-card" style="padding: 2.5rem; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div class="blog-meta">
              <span class="blog-category">${post.category}</span>
              <span>•</span>
              <span>${post.date}</span>
              <span>•</span>
              <span>${post.readTime}</span>
            </div>
            <h3 style="font-size: 1.35rem; margin: 0 0 1rem; color: var(--white); font-family: var(--font-display); line-height: 1.4;">
              ${post.title}
            </h3>
            <p style="color: var(--steel-muted); font-size: 0.9rem; line-height: 1.7; margin-bottom: 1.5rem;">
              ${post.excerpt}
            </p>
          </div>
          <div>
            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 1.5rem;">
              ${post.tags.map(t => `<span class="tag" style="font-size: 8px;">${t}</span>`).join('')}
            </div>
            <a href="blog.html?post=${post.slug}" class="btn btn-ghost btn-sm" style="width: fit-content;">
              Read Research Dossier →
            </a>
          </div>
        </div>
      `).join('');
    }
  }

})();

/* ============================================================
   7. UPCOMING-TALK TICKET (time-gated, auto-hides after end)
   ============================================================ */
(function () {
  'use strict';
  // Add future talks here. `end` is the moment the ticket disappears (ISO 8601 with offset).
  var TALKS = [
    {
      title: 'Did Your SOC See the Agent Go Rogue?',
      event: 'BSides Kolkata 2026',
      when: '4–5 Dec 2026 · Univ. of Calcutta',
      end: '2026-12-05T23:59:59+05:30',
      url: 'blog.html?post=aphasia-agentry-v0-2-0-soc-see-agent-go-rogue'
    }
  ];

  var ticket = document.getElementById('talk-ticket');
  if (!ticket) return; // only present on pages that include the markup

  var now = Date.now();
  // nearest talk still in the future, soonest end first
  var upcoming = TALKS
    .filter(function (t) { return new Date(t.end).getTime() > now; })
    .sort(function (a, b) { return new Date(a.end) - new Date(b.end); })[0];
  if (!upcoming) return;

  var dismissKey = 'talkTicketDismissed:' + upcoming.end;
  try { if (localStorage.getItem(dismissKey) === '1') return; } catch (e) {}

  document.getElementById('talk-ticket-title').textContent = upcoming.title;
  document.getElementById('talk-ticket-meta').textContent = upcoming.event + ' · ' + upcoming.when;
  document.getElementById('talk-ticket-link').setAttribute('href', upcoming.url);
  ticket.hidden = false;

  document.getElementById('talk-ticket-close').addEventListener('click', function () {
    ticket.hidden = true;
    try { localStorage.setItem(dismissKey, '1'); } catch (e) {}
  });

  // If the end passes while the page stays open, hide it then (cap setTimeout at ~24d).
  var msLeft = new Date(upcoming.end).getTime() - Date.now();
  if (msLeft > 0 && msLeft < 2147483647) {
    setTimeout(function () { ticket.hidden = true; }, msLeft);
  }
})();

/* ============================================================
   8. ROTATING FEATURED GITHUB REPO CARD (relevant repos only)
   ============================================================ */
(function () {
  'use strict';
  var card = document.getElementById('gh-repo-card');
  if (!card) return;
  var nameEl = document.getElementById('gh-repo-name');
  var descEl = document.getElementById('gh-repo-desc');
  var metaEl = document.getElementById('gh-repo-meta');

  var USER = 'mddanish';
  var RELEVANT = /security|ai\b|a\.i|llm|agent|mcp|red[\s-]?team|pentest|offensive|wazuh|\bbas\b|exploit|malware|evasion|\bc2\b|adversar|hack|cyber|soc|detection/i;

  // Safe fallback (shown if the GitHub API is unreachable)
  var repos = [{
    name: 'Aphasia-Agentry',
    desc: 'Evidence-based breach & attack simulation for AI agents and MCP servers.',
    url: 'https://github.com/mddanish/Aphasia-Agentry',
    meta: 'Python · AI agent BAS'
  }];

  var idx = 0, timer = null;

  function paint() {
    var r = repos[idx % repos.length];
    card.classList.add('gh-fading');
    setTimeout(function () {
      nameEl.textContent = r.name;
      descEl.textContent = r.desc || '';
      metaEl.textContent = r.meta || ('github.com/' + USER);
      card.setAttribute('href', r.url);
      card.classList.remove('gh-fading');
    }, 300);
  }
  function start() {
    paint();
    if (repos.length > 1 && !timer) {
      timer = setInterval(function () { idx++; paint(); }, 5000);
    }
  }

  fetch('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=updated', {
    headers: { 'Accept': 'application/vnd.github+json' }
  })
    .then(function (res) { return res.ok ? res.json() : Promise.reject(res.status); })
    .then(function (list) {
      if (!Array.isArray(list)) return;
      var relevant = list.filter(function (r) {
        if (r.fork || r.archived || r.private) return false;
        if (r.name === USER + '.github.io') return false;
        if (!r.description) return false;
        var hay = (r.name + ' ' + r.description + ' ' + (r.topics || []).join(' '));
        return RELEVANT.test(hay);
      });
      var pool = relevant.length ? relevant
        : list.filter(function (r) { return !r.fork && !r.archived && !r.private && r.description && r.name !== USER + '.github.io'; });
      if (!pool.length) return;
      pool.sort(function (a, b) {
        return (b.stargazers_count - a.stargazers_count) || (new Date(b.pushed_at) - new Date(a.pushed_at));
      });
      repos = pool.slice(0, 8).map(function (r) {
        var bits = [];
        if (typeof r.stargazers_count === 'number') bits.push('★ ' + r.stargazers_count);
        if (r.language) bits.push(r.language);
        return { name: r.name, desc: r.description, url: r.html_url, meta: bits.join(' · ') || ('github.com/' + USER) };
      });
      idx = 0;
      if (timer) { clearInterval(timer); timer = null; }
      start();
    })
    .catch(function () { /* keep fallback */ });

  start();
})();
