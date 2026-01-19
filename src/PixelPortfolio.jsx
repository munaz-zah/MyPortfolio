import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';

const PixelPortfolio = () => {
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [activeSection, setActiveSection] = useState('home');
  const [isMobile, setIsMobile] = useState(false);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const cursorPosRef = useRef({ x: 0, y: 0 });
  
  // Refs for scroll sections
  const homeRef = useRef(null);
  const projectsRef = useRef(null);
  const skillsRef = useRef(null);
  const certificationsRef = useRef(null);
  const contactRef = useRef(null);
  
  const fullText = "Full-stack engineer transforming complexity into elegant, scalable systems. Specializing in Java, Python, machine learning, and modern web technologies.";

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

  // Enhanced Three.js scene
  useEffect(() => {
    if (loading || !canvasRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    
    // Adjust particle count based on device
    const particleCount = isMobile ? 20 : 35;
    const shapes = [];
    const colors = [0x490F0F, 0xBD273B, 0xE46E80, 0x365245, 0x8B1E3F];
    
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
        color: colors[Math.floor(Math.random() * colors.length)],
        metalness: 0.8,
        roughness: 0.2,
        clearcoat: 0.7,
        clearcoatRoughness: 0.1,
        transmission: 0.15,
        transparent: true,
        opacity: 0.85,
        reflectivity: 0.9
      });
      const shape = new THREE.Mesh(geometry, material);
      
      shape.position.x = (Math.random() - 0.5) * 35;
      shape.position.y = (Math.random() - 0.5) * 25;
      shape.position.z = (Math.random() - 0.5) * 25 - 10;
      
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

    // Enhanced lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(15, 15, 8);
    scene.add(directionalLight);
    
    const pointLight1 = new THREE.PointLight(0xBD273B, 2, 60);
    pointLight1.position.set(20, 15, 15);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xE46E80, 1.8, 60);
    pointLight2.position.set(-20, 10, -15);
    scene.add(pointLight2);
    
    const pointLight3 = new THREE.PointLight(0x365245, 1.5, 50);
    pointLight3.position.set(0, -15, 10);
    scene.add(pointLight3);

    camera.position.z = 25;
    sceneRef.current = { scene, camera, renderer, shapes };

    let time = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.005;
      
      // Camera follows mouse (desktop only)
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
        
        if (Math.abs(shape.position.x) > 20) shape.userData.velocity.x *= -1;
        if (Math.abs(shape.position.y) > 15) shape.userData.velocity.y *= -1;
        if (Math.abs(shape.position.z) > 15) shape.position.z *= 0.95;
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
  }, [loading, isMobile]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            repeating-linear-gradient(45deg, #E1D6D9 0, #E1D6D9 1px, transparent 0, transparent 50%),
            repeating-linear-gradient(-45deg, #E1D6D9 0, #E1D6D9 1px, transparent 0, transparent 50%)
          `,
          backgroundSize: '60px 60px',
          opacity: 0.15
        }} />
        
        <div className="text-center z-10 px-4">
          <div className="mb-12 md:mb-16">
            <div className="relative w-32 h-32 md:w-40 md:h-40 mx-auto">
              <div className="absolute inset-0 rounded-full" style={{ 
                borderColor: '#BD273B',
                borderTopColor: 'transparent',
                borderWidth: '3px',
                borderStyle: 'solid',
                animation: 'spin 3s linear infinite'
              }} />
              <div className="absolute inset-6 rounded-full" style={{ 
                borderColor: '#E46E80',
                borderTopColor: 'transparent',
                borderWidth: '3px',
                borderStyle: 'solid',
                animation: 'spin 4s linear infinite reverse'
              }} />
              <div className="absolute inset-12 rounded-full" style={{ 
                borderColor: '#490F0F',
                borderTopColor: 'transparent',
                borderWidth: '3px',
                borderStyle: 'solid',
                animation: 'spin 5s linear infinite'
              }} />
            </div>
          </div>
          <div className="text-4xl md:text-6xl font-bold mb-4 md:mb-6 tracking-tight italic" style={{ 
            color: '#490F0F',
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700
          }}>
            Just a sec
          </div>
          <div className="text-2xl md:text-3xl font-light mb-6 md:mb-8 tracking-widest" style={{ 
            color: '#BD273B',
            letterSpacing: '0.3em'
          }}>
            {loadProgress}%
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-white overflow-hidden">
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage: `
          repeating-linear-gradient(45deg, #E1D6D9 0, #E1D6D9 1px, transparent 0, transparent 50%),
          repeating-linear-gradient(-45deg, #E1D6D9 0, #E1D6D9 1px, transparent 0, transparent 50%)
        `,
        backgroundSize: '80px 80px',
        opacity: 0.08
      }} />

      {/* Custom Cursor - desktop only */}
      {!isMobile && (
        <div 
          className="fixed pointer-events-none z-50 transition-transform duration-150"
          style={{
            left: cursorPos.x - 8,
            top: cursorPos.y - 8,
            width: '16px',
            height: '16px'
          }}
        >
          <div className="w-full h-full rounded-full border-2" style={{ 
            borderColor: '#BD273B',
            backgroundColor: 'rgba(189, 39, 59, 0.2)'
          }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#BD273B' }} />
          </div>
        </div>
      )}

      {/* Three.js Canvas - Visual only, events pass through */}
      <canvas ref={canvasRef} className="fixed inset-0 opacity-20 pointer-events-none" style={{ zIndex: 0 }} />

      {/* Main content wrapper with higher z-index and clickable elements */}
      <div className="relative pointer-events-auto" style={{ zIndex: 10 }}>

      {/* Navigation - Responsive - Centered */}
      <nav className="fixed top-0 left-0 right-0 z-40 p-4 md:p-6 bg-white bg-opacity-95 backdrop-blur-sm border-b" style={{ borderColor: '#E1D6D9' }}>
        <div className="container mx-auto flex justify-center items-center">
          <div className="flex gap-4 md:gap-10">
            {['Home', 'Projects', 'Skills', 'Certifications', 'Contact'].map(item => (
              <button
                key={item}
                onClick={() => scrollToSection(item.toLowerCase())}
                className="font-medium tracking-wide transition-all duration-300 hover:opacity-100 relative group text-xs md:text-base"
                style={{
                  color: activeSection === item.toLowerCase() ? '#BD273B' : '#490F0F',
                  opacity: activeSection === item.toLowerCase() ? 1 : 0.6,
                  letterSpacing: '0.1em'
                }}
              >
                {item}
                <div className="absolute -bottom-1 left-0 right-0 h-px scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" style={{ 
                  backgroundColor: '#BD273B',
                  transform: activeSection === item.toLowerCase() ? 'scaleX(1)' : 'scaleX(0)'
                }} />
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero Section - Fully Responsive */}
      <div ref={homeRef} className="relative z-10 container mx-auto px-4 md:px-8 pt-28 md:pt-40 pb-20 md:pb-28">
        <div className="max-w-5xl">
          <div className="text-xs md:text-sm mb-4 md:mb-6 tracking-widest font-semibold" style={{ 
            color: '#365245',
            letterSpacing: '0.3em'
          }}>
            HELLO I'M
          </div>
          
          <div className="space-y-1 md:space-y-2 mb-6 md:mb-10">
            <h1 className="font-bold leading-none" style={{ 
              color: '#490F0F',
              fontSize: 'clamp(3rem, 10vw, 5rem)',
              lineHeight: 0.9,
              fontWeight: 900
            }}>
              Munazzah
            </h1>
            <h1 className="font-bold leading-none" style={{ 
              color: '#BD273B',
              fontSize: 'clamp(2.8rem, 9vw, 4.5rem)',
              lineHeight: 0.9,
              fontWeight: 900
            }}>
              Tahreem
            </h1>
          </div>
          
          <div className="text-xl md:text-3xl mb-6 md:mb-8 font-bold" style={{ 
            color: '#365245',
            letterSpacing: '0.05em',
            fontFamily: "'Playfair Display', serif"
          }}>
            Full-Stack Engineer & ML Enthusiast
          </div>
          
          <div 
            className="text-base md:text-xl mb-10 md:mb-14 min-h-[100px] md:min-h-[120px] leading-relaxed max-w-3xl font-medium" 
            style={{ 
              color: '#490F0F'
            }}
          >
            {typedText}
            <span className="animate-pulse ml-1 opacity-50" style={{ color: '#BD273B' }}>▮</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
            <button 
              onClick={() => scrollToSection('projects')}
              className="px-8 md:px-10 py-3 md:py-4 font-medium tracking-widest transition-all duration-300 hover:scale-[1.02] relative group overflow-hidden text-xs md:text-sm w-full sm:w-auto"
              style={{
                backgroundColor: '#490F0F',
                color: '#ffffff',
                letterSpacing: '0.2em'
              }}
            >
              <span className="relative z-10">VIEW PROJECTS</span>
              <div className="absolute inset-0 bg-[#BD273B] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
            </button>
            <a
              href="/Munazzah_Tahreem_CV.pdf"
              download="Munazzah_Tahreem_CV.pdf"
              className="px-8 md:px-10 py-3 md:py-4 font-medium tracking-widest transition-all duration-300 hover:scale-[1.02] relative group text-xs md:text-sm w-full sm:w-auto inline-block text-center"
              style={{
                backgroundColor: 'transparent',
                color: '#365245',
                border: '1px solid #365245',
                letterSpacing: '0.2em'
              }}
            >
              <span className="relative z-10">DOWNLOAD CV</span>
              <div className="absolute inset-0 border-2 border-[#365245] opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          </div>
        </div>
      </div>

      {/* Experience Section - Responsive */}
      <div className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="flex items-center gap-4 md:gap-8 mb-10 md:mb-14">
          <div className="flex-1 h-px" style={{ backgroundColor: '#E1D6D9' }} />
          <h2 className="font-bold text-center whitespace-nowrap text-2xl md:text-4xl" style={{ 
            color: '#490F0F',
            letterSpacing: '0.1em'
          }}>
            Experience
          </h2>
          <div className="flex-1 h-px" style={{ backgroundColor: '#E1D6D9' }} />
        </div>
        
        <div className="bg-white border p-6 md:p-10 hover:shadow-xl transition-all duration-500 hover:-translate-y-1 group relative overflow-hidden" style={{ 
          borderColor: '#E1D6D9'
        }}>
          <div className="absolute top-0 left-0 w-12 md:w-16 h-12 md:h-16 border-t border-l" style={{ borderColor: '#BD273B' }} />
          <div className="absolute top-0 right-0 w-12 md:w-16 h-12 md:h-16 border-t border-r" style={{ borderColor: '#BD273B' }} />
          <div className="absolute bottom-0 left-0 w-12 md:w-16 h-12 md:h-16 border-b border-l" style={{ borderColor: '#BD273B' }} />
          <div className="absolute bottom-0 right-0 w-12 md:w-16 h-12 md:h-16 border-b border-r" style={{ borderColor: '#BD273B' }} />
          
          <div className="flex flex-col md:flex-row justify-between items-start mb-6 md:mb-8 gap-4 md:gap-6">
            <div>
              <h3 className="font-bold mb-2 md:mb-3 tracking-wide text-lg md:text-2xl" style={{ 
                color: '#490F0F'
              }}>
                Data Analytics & Cloud Intern
              </h3>
              <div className="font-semibold tracking-widest text-base md:text-lg" style={{ 
                color: '#BD273B',
                letterSpacing: '0.15em'
              }}>
                PwC India
              </div>
            </div>
            <div className="font-medium tracking-widest px-4 md:px-5 py-2 text-xs md:text-sm" style={{ 
              color: '#365245',
              backgroundColor: '#f8f6f7',
              letterSpacing: '0.1em'
            }}>
              MAR 2025 – MAY 2025
            </div>
          </div>
          <ul className="space-y-4 md:space-y-5 tracking-wide max-w-4xl text-sm md:text-lg" style={{ 
            color: '#490F0F'
          }}>
            <li className="flex">
              <span className="mr-3 md:mr-4 font-bold" style={{ color: '#BD273B' }}>—</span>
              <span>Automated backend development by building an LLD-to-code generator, reducing manual coding time by approximately <strong className="font-bold" style={{ color: '#BD273B' }}>40%</strong></span>
            </li>
            <li className="flex">
              <span className="mr-3 md:mr-4 font-bold" style={{ color: '#BD273B' }}>—</span>
              <span>Developed a Python parser to extract structured data from unstructured design documents, improving parsing accuracy by <strong className="font-bold" style={{ color: '#BD273B' }}>30%</strong></span>
            </li>
            <li className="flex">
              <span className="mr-3 md:mr-4 font-bold" style={{ color: '#BD273B' }}>—</span>
              <span>Optimized prompting strategies for large language models, increasing output consistency and reducing hallucination rates</span>
            </li>
            <li className="flex">
              <span className="mr-3 md:mr-4 font-bold" style={{ color: '#BD273B' }}>—</span>
              <span>Worked in Agile and cloud-native environments (AWS/GCP) using version control, scalable APIs, CI-style workflows, and modular components</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Projects Grid - Responsive */}
      <div ref={projectsRef} className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="flex items-center gap-4 md:gap-8 mb-10 md:mb-14">
          <div className="flex-1 h-px" style={{ backgroundColor: '#E1D6D9' }} />
          <h2 className="font-bold text-center whitespace-nowrap text-2xl md:text-4xl" style={{ 
            color: '#490F0F',
            letterSpacing: '0.1em'
          }}>
            Featured Projects
          </h2>
          <div className="flex-1 h-px" style={{ backgroundColor: '#E1D6D9' }} />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {[
            { 
              title: 'HideNSeek', 
              tech: ['Java', 'React', 'Docker', 'Spring Boot'],
              desc: 'Full-stack steganography platform using LSB algorithm with RESTful APIs for secure image-based data concealment and extraction.',
              color: '#490F0F',
              index: '01',
              github: 'https://github.com/yourusername/hidenSeek'
            },
            { 
              title: 'DocuMind', 
              tech: ['Python', 'FastAPI', 'React', 'FAISS'],
              desc: 'RAG application with hybrid search combining semantic embeddings and BM25 for intelligent document retrieval and Q&A.',
              color: '#BD273B',
              index: '02',
              github: 'https://github.com/yourusername/documind'
            },
            { 
              title: 'IntelliScan', 
              tech: ['TensorFlow', 'PyTorch', 'Flask', 'React'],
              desc: 'Deep learning pipeline for MRI tumor segmentation and classification with 94% accuracy using U-Net architecture.',
              color: '#365245',
              index: '03',
              github: 'https://github.com/yourusername/intelliscan'
            },
            { 
              title: 'My Portfolio', 
              tech: ['React.js', 'Three.js', 'Tailwind CSS', 'WebGL'],
              desc: 'Interactive 3D personal portfolio showcasing projects, skills, and certifications with real-time visual effects and modern design.',
              color: '#8B1E3F',
              index: '04',
              github: 'https://github.com/yourusername/portfolio'
            }
          ].map((project, i) => (
            <div
              key={i}
              className="bg-white border p-6 md:p-8 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 group cursor-pointer relative overflow-hidden"
              style={{ borderColor: '#E1D6D9' }}
            >
              <div className="absolute top-4 right-4 font-bold opacity-10" style={{ 
                color: project.color,
                fontSize: 'clamp(2.5rem, 8vw, 4rem)',
                lineHeight: 1
              }}>
                {project.index}
              </div>
              
              <div className="mb-5 md:mb-6">
                <div className="w-12 h-12 md:w-14 md:h-14 mb-4 md:mb-5 flex items-center justify-center rounded-sm" style={{ 
                  backgroundColor: `${project.color}15`,
                  border: `2px solid ${project.color}30`
                }}>
                  <div className="w-6 h-6 md:w-7 md:h-7 rounded-sm" style={{ 
                    backgroundColor: project.color
                  }} />
                </div>
                
                <h3 className="font-bold mb-2 md:mb-3 tracking-wide text-lg md:text-2xl" style={{ 
                  color: project.color
                }}>
                  {project.title}
                </h3>
                
                <p className="tracking-wide mb-5 md:mb-6 leading-relaxed text-sm md:text-lg" style={{ 
                  color: '#490F0F'
                }}>
                  {project.desc}
                </p>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-5 md:mb-6">
                {project.tech.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 font-medium tracking-wide border transition-all duration-300 group-hover:border-opacity-100 text-xs"
                    style={{ 
                      borderColor: `${project.color}40`,
                      color: project.color,
                      backgroundColor: 'transparent',
                      letterSpacing: '0.05em'
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
              
              <a 
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium tracking-wide transition-all duration-300 hover:gap-3 text-xs md:text-sm"
                style={{ color: project.color }}
              >
                <span>View on GitHub</span>
                <span>→</span>
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Skills Section - Responsive */}
      <div ref={skillsRef} className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="flex items-center gap-4 md:gap-8 mb-10 md:mb-14">
          <div className="flex-1 h-px" style={{ backgroundColor: '#E1D6D9' }} />
          <h2 className="font-bold text-center whitespace-nowrap text-2xl md:text-4xl" style={{ 
            color: '#490F0F',
            letterSpacing: '0.1em'
          }}>
            Technical Skills
          </h2>
          <div className="flex-1 h-px" style={{ backgroundColor: '#E1D6D9' }} />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div className="p-6 md:p-8 border bg-gradient-to-br from-white to-gray-50" style={{ borderColor: '#E1D6D9' }}>
            <div className="mb-5 md:mb-6 pb-4 md:pb-5 border-b" style={{ borderColor: '#E1D6D9' }}>
              <h3 className="font-bold tracking-widest text-sm md:text-base" style={{ 
                color: '#BD273B',
                letterSpacing: '0.15em',
                fontFamily: "'Playfair Display', serif"
              }}>
                LANGUAGES
              </h3>
            </div>
            <div className="flex flex-wrap gap-2 md:gap-2.5">
              {['Python', 'Java', 'C/C++', 'SQL', 'HTML/CSS'].map((skill, i) => (
                <span key={skill} className="font-medium tracking-wide px-3 md:px-4 py-1.5 md:py-2 border hover:scale-105 transition-all duration-300 cursor-pointer text-xs md:text-sm" style={{
                  color: '#490F0F',
                  borderColor: '#490F0F',
                  backgroundColor: 'white',
                  letterSpacing: '0.05em',
                  fontFamily: "'Playfair Display', serif",
                  transitionDelay: `${i * 50}ms`
                }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
          
          <div className="p-6 md:p-8 border bg-gradient-to-br from-white to-gray-50" style={{ borderColor: '#E1D6D9' }}>
            <div className="mb-5 md:mb-6 pb-4 md:pb-5 border-b" style={{ borderColor: '#E1D6D9' }}>
              <h3 className="font-bold tracking-widest text-sm md:text-base" style={{ 
                color: '#BD273B',
                letterSpacing: '0.15em',
                fontFamily: "'Playfair Display', serif"
              }}>
                FRAMEWORKS
              </h3>
            </div>
            <div className="flex flex-wrap gap-2 md:gap-2.5">
              {['React', 'FastAPI', 'Flask', 'Spring Boot', 'Node.js', 'Docker'].map((skill, i) => (
                <span key={skill} className="font-medium tracking-wide px-3 md:px-4 py-1.5 md:py-2 border hover:scale-105 transition-all duration-300 cursor-pointer text-xs md:text-sm" style={{
                  color: '#BD273B',
                  borderColor: '#BD273B',
                  backgroundColor: 'white',
                  letterSpacing: '0.05em',
                  fontFamily: "'Playfair Display', serif",
                  transitionDelay: `${i * 50}ms`
                }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
          
          <div className="p-6 md:p-8 border bg-gradient-to-br from-white to-gray-50" style={{ borderColor: '#E1D6D9' }}>
            <div className="mb-5 md:mb-6 pb-4 md:pb-5 border-b" style={{ borderColor: '#E1D6D9' }}>
              <h3 className="font-bold tracking-widest text-sm md:text-base" style={{ 
                color: '#BD273B',
                letterSpacing: '0.15em',
                fontFamily: "'Playfair Display', serif"
              }}>
                CONCEPTS
              </h3>
            </div>
            <div className="flex flex-wrap gap-2 md:gap-2.5">
              {['Machine Learning', 'NLP', 'APIs', 'Cloud', 'CI/CD', 'Kubernetes'].map((skill, i) => (
                <span key={skill} className="font-medium tracking-wide px-3 md:px-4 py-1.5 md:py-2 border hover:scale-105 transition-all duration-300 cursor-pointer text-xs md:text-sm" style={{
                  color: '#365245',
                  borderColor: '#365245',
                  backgroundColor: 'white',
                  letterSpacing: '0.05em',
                  fontFamily: "'Playfair Display', serif",
                  transitionDelay: `${i * 50}ms`
                }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Certifications Section - Responsive */}
      <div ref={certificationsRef} className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="flex items-center gap-4 md:gap-8 mb-10 md:mb-14">
          <div className="flex-1 h-px" style={{ backgroundColor: '#E1D6D9' }} />
          <h2 className="font-bold text-center whitespace-nowrap text-2xl md:text-4xl" style={{ 
            color: '#490F0F',
            letterSpacing: '0.1em'
          }}>
            Certifications
          </h2>
          <div className="flex-1 h-px" style={{ backgroundColor: '#E1D6D9' }} />
        </div>
        
        <div className="max-w-4xl mx-auto">
          <div className="bg-white border-2 p-6 md:p-10 hover:shadow-xl transition-all duration-500 hover:-translate-y-1 group relative overflow-hidden" style={{ 
            borderColor: '#365245'
          }}>
            <div className="absolute top-0 right-0 w-16 md:w-20 h-16 md:h-20 border-t-4 border-r-4" style={{ borderColor: '#BD273B' }} />
            
            <div className="flex flex-col md:flex-row justify-between items-start mb-5 md:mb-6 gap-4 md:gap-6">
              <div className="flex-1">
                <h3 className="font-bold mb-2 md:mb-3 tracking-wide text-lg md:text-2xl" style={{ 
                  color: '#490F0F'
                }}>
                  Databases and SQL for Data Science with Python
                </h3>
                <div className="font-semibold tracking-widest mb-4 md:mb-5 text-base md:text-lg" style={{ 
                  color: '#BD273B',
                  letterSpacing: '0.15em'
                }}>
                  IBM • Coursera
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 md:gap-2.5 mb-5 md:mb-6">
              {['SQL', 'Python', 'Data Science', 'Database Management'].map((skill, i) => (
                <span
                  key={i}
                  className="px-3 md:px-4 py-1.5 md:py-2 font-medium tracking-wide border-2 transition-all duration-300 text-xs md:text-sm"
                  style={{ 
                    borderColor: '#365245',
                    color: '#365245',
                    backgroundColor: '#f8f6f7',
                    letterSpacing: '0.05em'
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
            
            <a 
              href="https://coursera.org/share/385f250354e8f932661082e2a4007fcc"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 md:px-8 py-3 md:py-3.5 font-medium tracking-widest transition-all duration-300 hover:scale-105 relative overflow-hidden group text-xs md:text-sm"
              style={{
                backgroundColor: '#490F0F',
                color: '#ffffff',
                letterSpacing: '0.2em'
              }}
            >
              <span className="relative z-10">VIEW CERTIFICATE</span>
              <div className="absolute inset-0 bg-[#BD273B] transform translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
            </a>
          </div>
        </div>
      </div>

      {/* Contact Section - Responsive */}
      <div ref={contactRef} className="relative z-10 container mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="border-2 p-8 md:p-14 text-center relative" style={{ 
          borderColor: '#490F0F',
          backgroundColor: '#fcfbfb'
        }}>
          <div className="absolute top-4 md:top-6 left-4 md:left-6 w-3 md:w-4 h-3 md:h-4 border-2" style={{ borderColor: '#BD273B' }} />
          <div className="absolute top-4 md:top-6 right-4 md:right-6 w-3 md:w-4 h-3 md:h-4 border-2" style={{ borderColor: '#BD273B' }} />
          <div className="absolute bottom-4 md:bottom-6 left-4 md:left-6 w-3 md:w-4 h-3 md:h-4 border-2" style={{ borderColor: '#BD273B' }} />
          <div className="absolute bottom-4 md:bottom-6 right-4 md:right-6 w-3 md:w-4 h-3 md:h-4 border-2" style={{ borderColor: '#BD273B' }} />
          
          <div className="mb-6 md:mb-8">
            <h2 className="font-bold mb-4 md:mb-6 tracking-widest text-2xl md:text-4xl" style={{ 
              color: '#490F0F',
              letterSpacing: '0.15em',
              fontFamily: "'Playfair Display', serif"
            }}>
              LET'S CONNECT!
            </h2>
          </div>
          
          <p className="tracking-wide mb-8 md:mb-10 max-w-lg mx-auto text-sm md:text-lg" style={{ 
            color: '#490F0F'
          }}>
            Open to full-time opportunities and interesting projects
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-5">
            <a href="mailto:munazzah.2324@gmail.com" className="px-8 md:px-10 py-3 md:py-4 font-medium tracking-widest transition-all duration-300 hover:scale-[1.02] relative overflow-hidden group text-xs md:text-sm" style={{ 
              backgroundColor: '#490F0F',
              color: '#ffffff',
              letterSpacing: '0.2em'
            }}>
              <span className="relative z-10">EMAIL ME</span>
              <div className="absolute inset-0 bg-[#BD273B] transform translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </a>
            <a href="https://linkedin.com/in/munazzah-tahreem" target="_blank" rel="noopener noreferrer" className="px-8 md:px-10 py-3 md:py-4 font-medium tracking-widest border-2 transition-all duration-300 hover:scale-[1.02] group text-xs md:text-sm" style={{ 
              borderColor: '#365245',
              color: '#365245',
              letterSpacing: '0.2em'
            }}>
              <span className="relative z-10">LINKEDIN</span>
              <div className="absolute inset-0 bg-[#365245] opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
            </a>
          </div>
        </div>
      </div>

      </div> {/* End of main content wrapper */}

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,700&family=Libre+Baskerville:wght@400;700&display=swap');
        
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
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
        
        ::selection {
          background-color: #BD273B;
          color: white;
        }
        
        ::-moz-selection {
          background-color: #BD273B;
          color: white;
        }
        
        html {
          scroll-behavior: smooth;
        }
        
        /* Mobile optimizations */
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