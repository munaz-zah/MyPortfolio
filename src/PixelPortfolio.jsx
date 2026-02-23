import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';

const PixelPortfolio = () => {
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [activeSection, setActiveSection] = useState('home');
  const [isMobile, setIsMobile] = useState(false);
  const [darkMode, setDarkMode] = useState(true); // Dark mode by default
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const cursorPosRef = useRef({ x: 0, y: 0 });
  
  // Refs for scroll sections
  const homeRef = useRef(null);
  const projectsRef = useRef(null);
  const skillsRef = useRef(null);
  const certificationsRef = useRef(null);
  const contactRef = useRef(null);
  
  const fullText = "I like working with data to spot patterns, solve messy problems and build systems that actually scale. Currently exploring how tech, ML and good decisions come together to make platforms safer and smarter!";

  // Apply theme to document root
  useEffect(() => {
    // Set dark mode by default on first load
    document.documentElement.setAttribute('data-theme', 'dark');
    
    if (darkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [darkMode]);

  // Detect mobile/tablet
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Scroll to section function
  const scrollToSection = (section) => {
    setActiveSection(section);
    const refs = {
      home: homeRef,
      projects: projectsRef,
      skills: skillsRef,
      certifications: certificationsRef,
      contact: contactRef
    };
    
    if (refs[section]?.current) {
      refs[section].current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  
  // Detect which section is in view and update navigation
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100;
      
      const sections = [
        { name: 'home', ref: homeRef },
        { name: 'projects', ref: projectsRef },
        { name: 'skills', ref: skillsRef },
        { name: 'certifications', ref: certificationsRef },
        { name: 'contact', ref: contactRef }
      ];
      
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section.ref.current) {
          const sectionTop = section.ref.current.offsetTop;
          if (scrollPosition >= sectionTop - 100) {
            setActiveSection(section.name);
            break;
          }
        }
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Loading animation
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setLoading(false), 500);
          return 100;
        }
        return prev + 2;
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // Typewriter effect
  useEffect(() => {
    if (!loading) {
      let index = 0;
      const timer = setInterval(() => {
        if (index <= fullText.length) {
          setTypedText(fullText.slice(0, index));
          index++;
        } else {
          clearInterval(timer);
        }
      }, 40);
      return () => clearInterval(timer);
    }
  }, [loading]);

  // Custom cursor tracking (desktop only)
  useEffect(() => {
    if (!isMobile) {
      const handleMouseMove = (e) => {
        const newPos = { x: e.clientX, y: e.clientY };
        setCursorPos(newPos);
        cursorPosRef.current = newPos;
      };
      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
    }
  }, [isMobile]);

  // Enhanced Three.js scene with semantic colors
  useEffect(() => {
    if (loading || !canvasRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    
    const particleCount = isMobile ? 20 : 35;
    const shapes = [];
    
    // Semantic colors for Three.js - accent tones only
    const accentPrimary = darkMode ? 0xC97A88 : 0x7B2C3D;
    const accentSecondary = darkMode ? 0xE3A6B1 : 0xE8B4BC;
    const shapeColors = [accentPrimary, accentSecondary];
    
    for (let i = 0; i < particleCount; i++) {
      const geometryTypes = [
        THREE.IcosahedronGeometry,
        THREE.OctahedronGeometry,
        THREE.DodecahedronGeometry,
        THREE.TetrahedronGeometry,
        THREE.TorusGeometry
      ];
      
      const GeometryClass = geometryTypes[Math.floor(Math.random() * geometryTypes.length)];
      let geometry;
      
      if (GeometryClass === THREE.TorusGeometry) {
        geometry = new GeometryClass(Math.random() * 0.3 + 0.2, 0.1, 16, 32);
      } else {
        geometry = new GeometryClass(Math.random() * 0.5 + 0.2, 0);
      }
      
      const material = new THREE.MeshPhysicalMaterial({ 
        color: shapeColors[i % 2],
        metalness: 0.8,
        roughness: 0.2,
        clearcoat: 0.7,
        clearcoatRoughness: 0.1,
        transmission: 0.15,
        transparent: true,
        opacity: 0.85, // Increased for visibility
        reflectivity: 0.9
      });
      const shape = new THREE.Mesh(geometry, material);
      
      // Expanded spawn range for better distribution
      shape.position.x = (Math.random() - 0.5) * 50; // Increased from 35 to 50
      shape.position.y = (Math.random() - 0.5) * 40; // Increased from 25 to 40
      shape.position.z = (Math.random() - 0.5) * 35 - 10; // Increased from 25 to 35
      
      shape.rotation.x = Math.random() * Math.PI;
      shape.rotation.y = Math.random() * Math.PI;
      shape.rotation.z = Math.random() * Math.PI;
      
      shape.userData.velocity = {
        x: (Math.random() - 0.5) * 0.01,
        y: (Math.random() - 0.5) * 0.01,
        rotation: (Math.random() - 0.5) * 0.012,
        wobble: Math.random() * 0.5
      };
      
      scene.add(shape);
      shapes.push(shape);
    }

    // Soft, cinematic lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(15, 15, 8);
    scene.add(directionalLight);
    
    const pointLight1 = new THREE.PointLight(accentPrimary, 1.2, 60);
    pointLight1.position.set(20, 15, 15);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(accentSecondary, 1.0, 60);
    pointLight2.position.set(-20, 10, -15);
    scene.add(pointLight2);

    camera.position.z = 30; // Moved back from 25 to 30 for wider view
    sceneRef.current = { scene, camera, renderer, shapes };

    let time = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.005;
      
      if (!isMobile) {
        const targetRotationX = (cursorPosRef.current.y / window.innerHeight - 0.5) * 0.15;
        const targetRotationY = (cursorPosRef.current.x / window.innerWidth - 0.5) * 0.15;
        camera.rotation.x += (targetRotationX - camera.rotation.x) * 0.08;
        camera.rotation.y += (targetRotationY - camera.rotation.y) * 0.08;
      }
      
      shapes.forEach((shape, i) => {
        shape.position.x += shape.userData.velocity.x;
        shape.position.y += shape.userData.velocity.y + Math.sin(time + i * 0.5) * 0.002;
        shape.position.z += Math.cos(time + i * 0.3) * 0.001;
        
        shape.rotation.x += shape.userData.velocity.rotation;
        shape.rotation.y += shape.userData.velocity.rotation * 0.7;
        shape.rotation.z += shape.userData.velocity.rotation * 0.5;
        
        shape.scale.x = 1 + Math.sin(time * 2 + i) * 0.05;
        shape.scale.y = 1 + Math.cos(time * 2 + i) * 0.05;
        
        // Updated boundaries to match expanded distribution
        if (Math.abs(shape.position.x) > 28) shape.userData.velocity.x *= -1;
        if (Math.abs(shape.position.y) > 22) shape.userData.velocity.y *= -1;
        if (Math.abs(shape.position.z) > 20) shape.position.z *= 0.95;
      });
      
      pointLight1.position.x = 20 + Math.sin(time * 0.5) * 5;
      pointLight2.position.y = 10 + Math.cos(time * 0.7) * 3;
      
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [loading, isMobile, darkMode]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#120A0D' }}>
        <div className="text-center z-10 px-4">
          <div className="text-8xl md:text-9xl font-bold tracking-tight" style={{ 
            color: '#C97A88',
            fontFamily: "'Playfair Display', serif",
            fontWeight: 900
          }}>
            {loadProgress}%
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-main transition-colors duration-500">
      {/* Background pattern */}
      <div className="fixed inset-0 pointer-events-none pattern-bg" />

      {/* Custom Cursor - desktop only */}
      {!isMobile && (
        <div 
          className="cursor-custom"
          style={{
            left: cursorPos.x - 8,
            top: cursorPos.y - 8
          }}
        >
          <div className="cursor-ring" />
          <div className="cursor-dot" />
        </div>
      )}

      {/* Three.js Canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 0, opacity: 0.25 }} />

      {/* Main content wrapper */}
      <div className="relative pointer-events-auto" style={{ zIndex: 10 }}>

      {/* Dark Mode Toggle */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="theme-toggle"
        aria-label="Toggle dark mode"
      >
        {darkMode ? (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" fillRule="evenodd" clipRule="evenodd"></path>
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path>
          </svg>
        )}
      </button>

      {/* Navigation */}
      <nav className="nav-bar">
        <div className="container mx-auto flex justify-center items-center">
          <div className="flex gap-4 md:gap-10">
            {['Home', 'Projects', 'Skills', 'Certifications', 'Contact'].map(item => (
              <button
                key={item}
                onClick={() => scrollToSection(item.toLowerCase())}
                className={`nav-link ${activeSection === item.toLowerCase() ? 'nav-link-active' : ''}`}
              >
                {item}
                <div className={`nav-underline ${activeSection === item.toLowerCase() ? 'nav-underline-active' : ''}`} />
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div ref={homeRef} className="relative z-10 container mx-auto px-4 md:px-8 pt-28 md:pt-40 pb-20 md:pb-28">
        <div className="max-w-5xl">
          <div className="text-sm mb-4 md:mb-6 tracking-widest font-semibold text-muted" style={{ letterSpacing: '0.3em' }}>
            HELLO I'M
          </div>
          
          <div className="space-y-1 md:space-y-2 mb-6 md:mb-10">
            <h1 className="font-bold leading-none text-primary" style={{ 
              fontSize: 'clamp(3rem, 10vw, 5rem)',
              lineHeight: 0.9,
              fontWeight: 900
            }}>
              Munazzah
            </h1>
            <h1 className="font-bold leading-none text-accent-primary" style={{ 
              fontSize: 'clamp(2.8rem, 9vw, 4.5rem)',
              lineHeight: 0.9,
              fontWeight: 900
            }}>
              Tahreem
            </h1>
          </div>
          
          <div className="text-xl md:text-3xl mb-6 md:mb-8 font-bold text-accent-secondary playfair-font" style={{ 
            letterSpacing: '0.05em'
          }}>
            Software Engineer and AI - ML enthusiast
          </div>
          
          <div className="text-base md:text-xl mb-10 md:mb-14 min-h-[100px] md:min-h-[120px] leading-relaxed max-w-3xl font-medium text-primary">
            {typedText}
            <span className="animate-pulse ml-1 opacity-50 text-accent-primary">▮</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
            <button 
              onClick={() => scrollToSection('projects')}
              className="btn-primary"
            >
              <span className="relative z-10">VIEW PROJECTS</span>
              <div className="btn-primary-overlay" />
            </button>
            <a
              href="/Munazzah_Tahreem_CV.pdf"
              download="Munazzah_Tahreem_CV.pdf"
              className="btn-secondary"
            >
              <span className="relative z-10">DOWNLOAD CV</span>
              <div className="btn-secondary-overlay" />
            </a>
          </div>
        </div>
      </div>

      {/* Experience Section */}
      <div className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="section-header">
          <div className="section-divider" />
          <h2 className="section-title">Experience</h2>
          <div className="section-divider" />
        </div>
        
        <div className="card card-decorated">
          <div className="card-corner card-corner-tl" />
          <div className="card-corner card-corner-tr" />
          <div className="card-corner card-corner-bl" />
          <div className="card-corner card-corner-br" />
          
          <div className="flex flex-col md:flex-row justify-between items-start mb-6 md:mb-8 gap-4 md:gap-6">
            <div>
              <h3 className="text-lg md:text-2xl font-bold mb-2 md:mb-3 tracking-wide text-primary">
                Data Analytics & Cloud Intern
              </h3>
              <div className="text-base md:text-lg font-semibold tracking-widest text-accent-primary" style={{ letterSpacing: '0.15em' }}>
                PwC India
              </div>
            </div>
            <div className="badge-date">
              MAR 2025 – MAY 2025
            </div>
          </div>
          <ul className="space-y-4 md:space-y-5 tracking-wide max-w-4xl text-sm md:text-lg text-primary">
            <li className="flex">
              <span className="mr-3 md:mr-4 font-bold text-accent-primary">—</span>
              <span>Automated backend development by building an LLD-to-code generator, reducing manual coding time by approximately <strong className="font-bold text-accent-primary">40%</strong></span>
            </li>
            <li className="flex">
              <span className="mr-3 md:mr-4 font-bold text-accent-primary">—</span>
              <span>Developed a Python parser to extract structured data from unstructured design documents, improving parsing accuracy by <strong className="font-bold text-accent-primary">30%</strong></span>
            </li>
            <li className="flex">
              <span className="mr-3 md:mr-4 font-bold text-accent-primary">—</span>
              <span>Optimized prompting strategies for large language models, increasing output consistency and reducing hallucination rates</span>
            </li>
            <li className="flex">
              <span className="mr-3 md:mr-4 font-bold text-accent-primary">—</span>
              <span>Worked in Agile and cloud-native environments (AWS/GCP) using version control, scalable APIs, CI-style workflows, and modular components</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Projects Grid */}
      <div ref={projectsRef} className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="section-header">
          <div className="section-divider" />
          <h2 className="section-title">Featured Projects</h2>
          <div className="section-divider" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {[
            { 
              title: 'HideNSeek', 
              tech: ['Java', 'React', 'Docker', 'Spring Boot'],
              desc: 'Full-stack steganography platform using LSB algorithm with RESTful APIs for secure image-based data concealment and extraction.',
              index: '01',
              github: 'https://github.com/munaz-zah/HideNseek'
            },
            { 
              title: 'DocuMind', 
              tech: ['Python', 'FastAPI', 'React', 'FAISS'],
              desc: 'RAG application with hybrid search combining semantic embeddings and BM25 for intelligent document retrieval and Q&A.',
              index: '02',
              github: 'https://github.com/munaz-zah/DocuMind'
            },
            { 
              title: 'IntelliScan', 
              tech: ['TensorFlow', 'PyTorch', 'Flask', 'React'],
              desc: 'Deep learning pipeline for MRI tumor segmentation and classification with 94% accuracy using U-Net architecture.',
              index: '03',
              github: 'https://github.com/munaz-zah/IntelliScan'
            },
            { 
              title: 'My Portfolio', 
              tech: ['React.js', 'Three.js', 'Tailwind CSS', 'WebGL'],
              desc: 'Interactive 3D personal portfolio showcasing projects, skills, and certifications with real-time visual effects and modern design.',
              index: '04',
              github: 'https://github.com/munaz-zah/MyPortfolio'
            }
          ].map((project, i) => (
            <div key={i} className="project-card">
              <div className="project-index">{project.index}</div>
              
              <div className="mb-5 md:mb-6">
                <div className="project-icon">
                  <div className="project-icon-inner" />
                </div>
                
                <a 
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-title"
                >
                  {project.title}
                </a>
                
                <p className="tracking-wide mb-5 md:mb-6 leading-relaxed text-sm md:text-lg text-primary">
                  {project.desc}
                </p>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-5 md:mb-6">
                {project.tech.map((t, idx) => (
                  <span key={idx} className="tech-badge">
                    {t}
                  </span>
                ))}
              </div>
              
              <a 
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link"
              >
                <span>View on GitHub</span>
                <span>→</span>
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Skills Section */}
      <div ref={skillsRef} className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="section-header">
          <div className="section-divider" />
          <h2 className="section-title">Technical Skills</h2>
          <div className="section-divider" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div className="skill-card">
            <div className="skill-card-header">
              <h3 className="skill-card-title">LANGUAGES</h3>
            </div>
            <div className="flex flex-wrap gap-2 md:gap-2.5">
              {['Python', 'Java', 'C/C++', 'SQL', 'HTML/CSS'].map((skill, i) => (
                <span key={skill} className="skill-badge" style={{ transitionDelay: `${i * 50}ms` }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
          
          <div className="skill-card">
            <div className="skill-card-header">
              <h3 className="skill-card-title">FRAMEWORKS</h3>
            </div>
            <div className="flex flex-wrap gap-2 md:gap-2.5">
              {['React', 'FastAPI', 'Flask', 'Spring Boot', 'Node.js', 'Docker'].map((skill, i) => (
                <span key={skill} className="skill-badge" style={{ transitionDelay: `${i * 50}ms` }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
          
          <div className="skill-card">
            <div className="skill-card-header">
              <h3 className="skill-card-title">CONCEPTS</h3>
            </div>
            <div className="flex flex-wrap gap-2 md:gap-2.5">
              {['Machine Learning', 'NLP', 'APIs', 'Cloud', 'CI/CD', 'Kubernetes'].map((skill, i) => (
                <span key={skill} className="skill-badge" style={{ transitionDelay: `${i * 50}ms` }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Certifications Section */}
      <div ref={certificationsRef} className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="section-header">
          <div className="section-divider" />
          <h2 className="section-title">Certifications</h2>
          <div className="section-divider" />
        </div>
        
        <div className="max-w-4xl mx-auto">
          <div className="cert-card">
            <div className="cert-corner" />
            
            <div className="flex flex-col md:flex-row justify-between items-start mb-5 md:mb-6 gap-4 md:gap-6">
              <div className="flex-1">
                <h3 className="text-lg md:text-2xl font-bold mb-2 md:mb-3 tracking-wide text-primary">
                  Databases and SQL for Data Science with Python
                </h3>
                <div className="text-base md:text-lg font-semibold tracking-widest mb-4 md:mb-5 text-accent-primary" style={{ letterSpacing: '0.15em' }}>
                  IBM • Coursera
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 md:gap-2.5 mb-5 md:mb-6">
              {['SQL', 'Python', 'Data Science', 'Database Management'].map((skill, i) => (
                <span key={i} className="cert-badge">
                  {skill}
                </span>
              ))}
            </div>
            
            <a 
              href="https://coursera.org/share/385f250354e8f932661082e2a4007fcc"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <span className="relative z-10">VIEW CERTIFICATE</span>
              <div className="btn-primary-overlay" />
            </a>
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div ref={contactRef} className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="contact-card">
          <div className="contact-corner contact-corner-tl" />
          <div className="contact-corner contact-corner-tr" />
          <div className="contact-corner contact-corner-bl" />
          <div className="contact-corner contact-corner-br" />
          
          <div className="mb-6 md:mb-8">
            <h2 className="text-2xl md:text-4xl font-bold mb-4 md:mb-6 tracking-widest text-primary playfair-font" style={{ letterSpacing: '0.15em' }}>
              LET'S CONNECT!
            </h2>
          </div>
          
          <p className="tracking-wide mb-8 md:mb-10 max-w-lg mx-auto text-sm md:text-lg text-primary">
            Open to full-time opportunities and interesting projects
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-5">
            <a 
              href="mailto:munazzah.2324@gmail.com" 
              className="btn-primary"
            >
              <span className="relative z-10">EMAIL ME</span>
              <div className="btn-primary-overlay" />
            </a>
            <a 
              href="https://linkedin.com/in/munazzah-tahreem" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-secondary"
            >
              <span className="relative z-10">LINKEDIN</span>
            </a>
            <a 
              href="https://github.com/munaz-zah" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-secondary"
            >
              <span className="relative z-10">GITHUB</span>
            </a>
          </div>
        </div>
      </div>

      </div> {/* End of main content wrapper */}

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,700&family=Libre+Baskerville:wght@400;700&display=swap');
        
        /* ═══════════════════════════════════════════════════════════ */
        /* CSS VARIABLES - SEMANTIC COLOR SYSTEM */
        /* ═══════════════════════════════════════════════════════════ */
        
        :root {
          /* Light Theme - Romantic burgundy/rose */
          --bg-main: #FAF7F5;
          --bg-surface: #FFFFFF;
          --text-primary: #2B1E1E;
          --text-muted: #6F5A5E;
          --accent-primary: #7B2C3D;
          --accent-secondary: #E8B4BC;
          --border-subtle: #E6DADD;
        }
        
        [data-theme="dark"] {
          /* Dark Theme - Moody sophistication */
          --bg-main: #120A0D;
          --bg-surface: #1E1216;
          --text-primary: #F4ECE8;
          --text-muted: #9C8C90;
          --accent-primary: #C97A88;
          --accent-secondary: #E3A6B1;
          --border-subtle: #3A2A2E;
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* SEMANTIC COLOR CLASSES */
        /* ═══════════════════════════════════════════════════════════ */
        
        .bg-main { background-color: var(--bg-main); }
        .bg-surface { background-color: var(--bg-surface); }
        .text-primary { color: var(--text-primary); }
        .text-muted { color: var(--text-muted); }
        .text-accent-primary { color: var(--accent-primary); }
        .text-accent-secondary { color: var(--accent-secondary); }
        .border-subtle { border-color: var(--border-subtle); }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* BASE STYLES */
        /* ═══════════════════════════════════════════════════════════ */
        
        * {
          font-family: 'Libre Baskerville', serif;
          cursor: ${!isMobile ? 'none' : 'auto'};
        }
        
        h1, h2, h3 {
          font-family: 'Playfair Display', serif;
        }
        
        .playfair-font {
          font-family: 'Playfair Display', serif !important;
        }
        
        button, a {
          cursor: ${!isMobile ? 'none' : 'pointer'};
        }
        
        ::selection {
          background-color: var(--accent-primary);
          color: var(--bg-surface);
        }
        
        html {
          scroll-behavior: smooth;
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* PATTERN & BACKGROUND */
        /* ═══════════════════════════════════════════════════════════ */
        
        .pattern-bg {
          background-image: 
            repeating-linear-gradient(45deg, var(--border-subtle) 0, var(--border-subtle) 1px, transparent 0, transparent 50%),
            repeating-linear-gradient(-45deg, var(--border-subtle) 0, var(--border-subtle) 1px, transparent 0, transparent 50%);
          background-size: 60px 60px;
          opacity: 0.15;
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* LOADING SCREEN */
        /* ═══════════════════════════════════════════════════════════ */
        
        .loading-circle {
          position: absolute;
          border-radius: 9999px;
          border-width: 3px;
          border-style: solid;
          border-color: var(--accent-primary);
          border-top-color: transparent;
        }
        
        .loading-circle-1 {
          inset: 0;
          animation: spin 3s linear infinite;
        }
        
        .loading-circle-2 {
          inset: 1.5rem;
          border-color: var(--accent-secondary);
          border-top-color: transparent;
          animation: spin 4s linear infinite reverse;
        }
        
        .loading-circle-3 {
          inset: 3rem;
          border-color: var(--text-muted);
          border-top-color: transparent;
          animation: spin 5s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* CURSOR */
        /* ═══════════════════════════════════════════════════════════ */
        
        .cursor-custom {
          position: fixed;
          pointer-events: none;
          z-index: 9999;
          width: 16px;
          height: 16px;
          transition: transform 150ms;
        }
        
        .cursor-ring {
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          border: 2px solid var(--accent-primary);
          background-color: color-mix(in srgb, var(--accent-primary) 20%, transparent);
        }
        
        .cursor-dot {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .cursor-dot::after {
          content: '';
          width: 6px;
          height: 6px;
          border-radius: 9999px;
          background-color: var(--accent-primary);
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* THEME TOGGLE */
        /* ═══════════════════════════════════════════════════════════ */
        
        .theme-toggle {
          position: fixed;
          top: 5rem;
          right: 1rem;
          z-index: 50;
          padding: 0.75rem;
          border-radius: 9999px;
          background-color: var(--bg-surface);
          border: 2px solid var(--border-subtle);
          color: var(--text-primary);
          transition: all 300ms;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
        }
        
        .theme-toggle:hover {
          transform: scale(1.1);
        }
        
        @media (min-width: 768px) {
          .theme-toggle {
            right: 2rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* NAVIGATION */
        /* ═══════════════════════════════════════════════════════════ */
        
        .nav-bar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 40;
          padding: 1rem 1.5rem;
          background-color: color-mix(in srgb, var(--bg-main) 95%, transparent);
          backdrop-filter: blur(8px);
          border-bottom: 1px solid var(--border-subtle);
          transition: all 500ms;
        }
        
        .nav-link {
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.1em;
          color: var(--text-primary);
          opacity: 0.6;
          transition: all 300ms;
          position: relative;
        }
        
        .nav-link:hover {
          opacity: 1;
        }
        
        .nav-link-active {
          color: var(--accent-primary);
          opacity: 1;
        }
        
        .nav-underline {
          position: absolute;
          bottom: -0.25rem;
          left: 0;
          right: 0;
          height: 1px;
          background-color: var(--accent-primary);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 300ms;
        }
        
        .nav-link:hover .nav-underline,
        .nav-underline-active {
          transform: scaleX(1);
        }
        
        @media (min-width: 768px) {
          .nav-bar {
            padding: 1.5rem;
          }
          .nav-link {
            font-size: 1rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* BUTTONS */
        /* ═══════════════════════════════════════════════════════════ */
        
        .btn-primary {
          display: inline-block;
          padding: 0.75rem 2rem;
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.2em;
          text-align: center;
          background-color: var(--accent-primary);
          color: var(--bg-surface);
          transition: all 300ms;
          position: relative;
          overflow: hidden;
          width: 100%;
        }
        
        .btn-primary-overlay {
          position: absolute;
          inset: 0;
          background-color: var(--accent-secondary);
          transform: translateX(-100%);
          transition: transform 500ms;
        }
        
        .btn-primary:hover {
          transform: scale(1.02);
        }
        
        .btn-primary:hover .btn-primary-overlay {
          transform: translateX(0);
        }
        
        .btn-secondary {
          display: inline-block;
          padding: 0.75rem 2rem;
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.2em;
          text-align: center;
          background-color: transparent;
          color: var(--text-primary);
          border: 2px solid var(--text-primary);
          transition: all 300ms;
          position: relative;
          width: 100%;
        }
        
        .btn-secondary-overlay {
          position: absolute;
          inset: 0;
          border: 2px solid var(--accent-primary);
          opacity: 0;
          transition: opacity 300ms;
        }
        
        .btn-secondary:hover {
          transform: scale(1.02);
        }
        
        .btn-secondary:hover .btn-secondary-overlay {
          opacity: 1;
        }
        
        @media (min-width: 640px) {
          .btn-primary,
          .btn-secondary {
            width: auto;
          }
        }
        
        @media (min-width: 768px) {
          .btn-primary,
          .btn-secondary {
            padding: 1rem 2.5rem;
            font-size: 0.875rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* SECTIONS */
        /* ═══════════════════════════════════════════════════════════ */
        
        .section-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2.5rem;
        }
        
        .section-divider {
          flex: 1;
          height: 1px;
          background-color: var(--border-subtle);
          transition: background-color 500ms;
        }
        
        .section-title {
          font-size: 1.5rem;
          font-weight: 700;
          text-align: center;
          white-space: nowrap;
          color: var(--text-primary);
          letter-spacing: 0.1em;
          transition: color 500ms;
        }
        
        @media (min-width: 768px) {
          .section-header {
            gap: 2rem;
            margin-bottom: 3.5rem;
          }
          .section-title {
            font-size: 2.25rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* CARDS */
        /* ═══════════════════════════════════════════════════════════ */
        
        .card {
          border: 1px solid var(--border-subtle);
          background-color: var(--bg-surface);
          padding: 1.5rem 2.5rem;
          transition: all 500ms;
          position: relative;
          overflow: hidden;
        }
        
        .card:hover {
          box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);
          transform: translateY(-0.25rem);
        }
        
        .card-decorated {
          position: relative;
        }
        
        .card-corner {
          position: absolute;
          width: 3rem;
          height: 3rem;
          border-color: var(--accent-primary);
          transition: border-color 500ms;
        }
        
        .card-corner-tl {
          top: 0;
          left: 0;
          border-top: 1px solid;
          border-left: 1px solid;
        }
        
        .card-corner-tr {
          top: 0;
          right: 0;
          border-top: 1px solid;
          border-right: 1px solid;
        }
        
        .card-corner-bl {
          bottom: 0;
          left: 0;
          border-bottom: 1px solid;
          border-left: 1px solid;
        }
        
        .card-corner-br {
          bottom: 0;
          right: 0;
          border-bottom: 1px solid;
          border-right: 1px solid;
        }
        
        @media (min-width: 768px) {
          .card {
            padding: 2.5rem;
          }
          .card-corner {
            width: 4rem;
            height: 4rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* BADGES */
        /* ═══════════════════════════════════════════════════════════ */
        
        .badge-date {
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.1em;
          padding: 0.5rem 1rem;
          color: var(--text-primary);
          background-color: var(--accent-secondary);
          transition: all 500ms;
        }
        
        @media (min-width: 768px) {
          .badge-date {
            font-size: 0.875rem;
            padding: 0.5rem 1.25rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* PROJECTS */
        /* ═══════════════════════════════════════════════════════════ */
        
        .project-card {
          border: 1px solid var(--border-subtle);
          background-color: var(--bg-surface);
          padding: 1.5rem 2rem;
          transition: all 500ms;
          position: relative;
          overflow: hidden;
          cursor: pointer;
        }
        
        .project-card:hover {
          box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);
          transform: translateY(-0.5rem);
        }
        
        .project-index {
          position: absolute;
          top: 1rem;
          right: 1rem;
          font-size: clamp(2.5rem, 8vw, 4rem);
          line-height: 1;
          font-weight: 700;
          color: var(--accent-primary);
          opacity: 0.1;
          transition: color 500ms;
        }
        
        .project-icon {
          width: 3rem;
          height: 3rem;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 0.125rem;
          background-color: color-mix(in srgb, var(--accent-primary) 10%, transparent);
          border: 2px solid color-mix(in srgb, var(--accent-primary) 20%, transparent);
          transition: all 300ms;
        }
        
        .project-icon-inner {
          width: 1.5rem;
          height: 1.5rem;
          border-radius: 0.125rem;
          background-color: var(--accent-primary);
        }
        
        .project-title {
          display: block;
          font-size: 1.125rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          letter-spacing: 0.025em;
          color: var(--accent-primary);
          transition: all 300ms;
        }
        
        .project-title:hover {
          text-decoration: underline;
        }
        
        .tech-badge {
          padding: 0.375rem 0.75rem;
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.05em;
          border: 1px solid color-mix(in srgb, var(--accent-primary) 30%, transparent);
          color: var(--accent-primary);
          background-color: transparent;
          transition: all 300ms;
        }
        
        .project-card:hover .tech-badge {
          border-color: var(--accent-primary);
        }
        
        .project-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.05em;
          color: var(--accent-primary);
          transition: all 300ms;
        }
        
        .project-link:hover {
          gap: 0.75rem;
        }
        
        @media (min-width: 768px) {
          .project-card {
            padding: 2rem;
          }
          .project-icon {
            width: 3.5rem;
            height: 3.5rem;
            margin-bottom: 1.25rem;
          }
          .project-icon-inner {
            width: 1.75rem;
            height: 1.75rem;
          }
          .project-title {
            font-size: 1.5rem;
            margin-bottom: 0.75rem;
          }
          .project-link {
            font-size: 0.875rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* SKILLS */
        /* ═══════════════════════════════════════════════════════════ */
        
        .skill-card {
          padding: 1.5rem 2rem;
          border: 1px solid var(--border-subtle);
          background: linear-gradient(to bottom right, var(--bg-surface), var(--bg-main));
          transition: all 500ms;
        }
        
        .skill-card-header {
          margin-bottom: 1.25rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-subtle);
          transition: border-color 500ms;
        }
        
        .skill-card-title {
          font-size: 0.875rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: var(--accent-primary);
          font-family: 'Playfair Display', serif;
          transition: color 500ms;
        }
        
        .skill-badge {
          padding: 0.375rem 0.75rem;
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.05em;
          border: 1px solid var(--accent-primary);
          color: var(--accent-primary);
          background-color: var(--bg-surface);
          font-family: 'Playfair Display', serif;
          transition: all 300ms;
          cursor: pointer;
        }
        
        .skill-badge:hover {
          transform: scale(1.05);
        }
        
        @media (min-width: 768px) {
          .skill-card {
            padding: 2rem;
          }
          .skill-card-header {
            margin-bottom: 1.5rem;
            padding-bottom: 1.25rem;
          }
          .skill-card-title {
            font-size: 1rem;
          }
          .skill-badge {
            padding: 0.5rem 1rem;
            font-size: 0.875rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* CERTIFICATIONS */
        /* ═══════════════════════════════════════════════════════════ */
        
        .cert-card {
          border: 2px solid var(--accent-secondary);
          background-color: var(--bg-surface);
          padding: 1.5rem 2.5rem;
          position: relative;
          overflow: hidden;
          transition: all 500ms;
        }
        
        .cert-card:hover {
          box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);
          transform: translateY(-0.25rem);
        }
        
        .cert-corner {
          position: absolute;
          top: 0;
          right: 0;
          width: 4rem;
          height: 4rem;
          border-top: 4px solid var(--accent-primary);
          border-right: 4px solid var(--accent-primary);
          transition: border-color 500ms;
        }
        
        .cert-badge {
          padding: 0.375rem 0.75rem;
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.05em;
          border: 2px solid var(--accent-secondary);
          color: var(--accent-secondary);
          background-color: color-mix(in srgb, var(--accent-secondary) 10%, var(--bg-main));
          transition: all 300ms;
        }
        
        @media (min-width: 768px) {
          .cert-card {
            padding: 2.5rem;
          }
          .cert-corner {
            width: 5rem;
            height: 5rem;
          }
          .cert-badge {
            padding: 0.5rem 1rem;
            font-size: 0.875rem;
          }
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* CONTACT */
        /* ═══════════════════════════════════════════════════════════ */
        
        .contact-card {
          border: 2px solid var(--accent-primary);
          background-color: var(--bg-surface);
          padding: 2rem 3.5rem;
          text-align: center;
          position: relative;
          transition: all 500ms;
        }
        
        .contact-corner {
          position: absolute;
          width: 0.75rem;
          height: 0.75rem;
          border: 2px solid var(--accent-primary);
          transition: border-color 500ms;
        }
        
        .contact-corner-tl { top: 1rem; left: 1rem; }
        .contact-corner-tr { top: 1rem; right: 1rem; }
        .contact-corner-bl { bottom: 1rem; left: 1rem; }
        .contact-corner-br { bottom: 1rem; right: 1rem; }
        
        @media (min-width: 768px) {
          .contact-card {
            padding: 3.5rem;
          }
          .contact-corner {
            width: 1rem;
            height: 1rem;
          }
          .contact-corner-tl { top: 1.5rem; left: 1.5rem; }
          .contact-corner-tr { top: 1.5rem; right: 1.5rem; }
          .contact-corner-bl { bottom: 1.5rem; left: 1.5rem; }
          .contact-corner-br { bottom: 1.5rem; right: 1.5rem; }
        }
        
        @media (max-width: 768px) {
          body {
            overflow-x: hidden;
          }
        }
      `}</style>
    </div>
  );
};

export default PixelPortfolio;
