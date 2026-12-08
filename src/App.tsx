import { useEffect, useState } from 'react'
import { ArrowRight, Mail, Menu, X, Code2, Car, Gamepad2, MapPin, UserRound, BriefcaseBusiness, Heart } from 'lucide-react'
import './App.css'

const skills = ['Python', 'HTML', 'CSS', 'Software Development', 'Problem Solving']
const gallery = [
  { title: 'Lifestyle', icon: UserRound, caption: 'The moments that make up everyday life.' },
  { title: 'Cars & Automobiles', icon: Car, caption: 'Automotive design, culture, and inspiration.' },
  { title: 'Gaming', icon: Gamepad2, caption: 'Games, strategy, and memorable challenges.' },
  { title: 'Travel & Adventures', icon: MapPin, caption: 'Places, discoveries, and new perspectives.' },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [galleryItems, setGalleryItems] = useState<Array<{id:number,title:string,caption:string,filename:string,category:string}>>([])
  const [adminOpen, setAdminOpen] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadCaption, setUploadCaption] = useState('')
  const [uploadCategory, setUploadCategory] = useState('Lifestyle')
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadMessage, setUploadMessage] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    fetch('https://wadley-eugene-api.onrender.com/api/gallery')
      .then(response => response.ok ? response.json() : [])
      .then(items => setGalleryItems(items))
      .catch(() => setGalleryItems([]))
  }, [])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const loginAdmin = async () => {
    setUploadMessage('Signing in...')
    const response = await fetch('https://wadley-eugene-api.onrender.com/api/admin/login', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({username,password}),
    })
    if (!response.ok) { setUploadMessage('Incorrect administrator credentials.'); return }
    const data = await response.json(); setToken(data.token); setUploadMessage('Signed in. Choose pictures to upload.')
  }

  const uploadPicture = async () => {
    if (!token) { setUploadMessage('Sign in first.'); return }
    if (!uploadFile) { setUploadMessage('Choose a picture first.'); return }
    const form = new FormData()
    form.append('file', uploadFile)
    const params = new URLSearchParams({title:uploadTitle || 'Personal photo', category:uploadCategory, caption:uploadCaption})
    const response = await fetch(`https://wadley-eugene-api.onrender.com/api/admin/gallery?${params}`, {
      method:'POST', headers:{Authorization:`Bearer ${token}`}, body:form,
    })
    if (!response.ok) { setUploadMessage('Upload failed.'); return }
    setUploadMessage('Picture uploaded successfully.')
    const fresh = await fetch('https://wadley-eugene-api.onrender.com/api/gallery').then(r => r.json())
    setGalleryItems(fresh); setUploadFile(null); setUploadTitle(''); setUploadCaption('')
  }

  return (
    <div className="site-shell">
      <nav className={scrolled ? 'nav scrolled' : 'nav'}>
        <button className="brand" onClick={() => scrollTo('home')} aria-label="Back to top"><span>WE</span></button>
        <div className={menuOpen ? 'nav-links open' : 'nav-links'}>
          {['Home', 'About', 'Portfolio', 'Life', 'Resume', 'Contact'].map((item) => (
            <button key={item} onClick={() => scrollTo(item === 'About' ? 'about' : item.toLowerCase())}>{item}</button>
          ))}
          <button className="private-link" onClick={() => scrollTo('loans')}>Private Dashboard</button>
        </div>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
      </nav>

      <main>
        <section className="hero-section" id="home">
          <div className="orb orb-one" /><div className="orb orb-two" /><div className="grid-overlay" />
          <div className="hero-copy reveal">
            <p className="eyebrow"><span /> Software Developer</p>
            <h1>Wadley<br /><em>Eugene</em></h1>
            <p className="hero-lead">Building ideas through code, creativity, and continuous learning.</p>
            <div className="hero-actions">
              <button className="primary-button" onClick={() => scrollTo('portfolio')}>Explore my work <ArrowRight size={18} /></button>
              <button className="text-button" onClick={() => scrollTo('contact')}>Get in touch <span>↗</span></button>
            </div>
          </div>
          <div className="hero-visual reveal">
            <div className="portrait-frame"><div className="portrait-placeholder"><Code2 size={72} /><span>WE</span></div><div className="status-card"><i /> Available for opportunities</div></div>
          </div>
          <div className="scroll-cue"><span>SCROLL</span><i /></div>
        </section>

        <section className="section about-section" id="about">
          <div className="section-label"><span>01</span> About Me</div>
          <div className="about-grid">
            <h2>Curious mind.<br /><em>Creator's spirit.</em></h2>
            <div className="about-copy"><p className="lead">I'm Wadley Eugene, a software developer passionate about technology, programming, creativity, and building things that can make a difference.</p><p>I started learning Python and have experience with basic HTML and CSS. I enjoy solving problems, learning new technologies, and turning ideas into real projects.</p><p>Programming gives me a way to control technology, create opportunities, and bring ideas to life. I am ambitious, creative, honest, reliable, curious, and always learning.</p><button className="text-button" onClick={() => scrollTo('resume')}>Read my journey <ArrowRight size={16} /></button></div>
          </div>
          <div className="values-row">{['Ambitious', 'Creative', 'Honest', 'Reliable', 'Curious', 'Always learning'].map((value, i) => <div key={value}><span>0{i + 1}</span>{value}</div>)}</div>
        </section>

        <section className="section portfolio-section" id="portfolio">
          <div className="section-label"><span>02</span> Selected Work</div>
          <div className="section-heading"><h2>Personal <em>projects</em></h2><p>Things I’m building and learning through.</p></div>
          <div className="project-feature">
            <div className="project-preview"><div className="code-window"><div className="window-bar"><i /><i /><i /></div><Code2 size={80} /><p>IDEAS → CODE → IMPACT</p></div></div>
            <div className="project-info"><p className="project-number">01 / Featured</p><h3>TreatSpin</h3><p>A personal software project developed through curiosity, experimentation, and a desire to build something useful and memorable.</p><div className="tech-list"><span>Python</span><span>Web</span><span>In Development</span></div></div>
          </div>
          <div className="skills-grid">{skills.map((skill, i) => <div className="skill-card" key={skill}><span>0{i + 1}</span><h3>{skill}</h3><div className="skill-line" /></div>)}</div>
        </section>

        <section className="section life-section" id="life">
          <div className="section-label"><span>03</span> My Life</div>
          <div className="section-heading"><h2>Beyond <em>the code</em></h2><p>Interests, moments, and the things that inspire me.</p></div>
          <div className="gallery-grid">{galleryItems.length ? galleryItems.map((item, i) => <article className={`gallery-card card-${i % 4 + 1}`} key={item.id} style={{backgroundImage:`linear-gradient(180deg,transparent 35%,rgba(9,10,10,.95)),url(https://wadley-eugene-api.onrender.com/api/media/${encodeURIComponent(item.filename)})`,backgroundSize:'cover',backgroundPosition:'center'}}><div className="gallery-meta"><span>{item.category}</span><h3>{item.title}</h3><p>{item.caption}</p></div></article>) : gallery.map(({ title, icon: Icon, caption }, i) => <article className={`gallery-card card-${i + 1}`} key={title}><div className="gallery-icon"><Icon size={42} /></div><div className="gallery-meta"><span>0{i + 1}</span><h3>{title}</h3><p>{caption}</p></div></article>)}</div>
          <button className="text-button gallery-admin-toggle" onClick={() => setAdminOpen(!adminOpen)}>Private photo uploader <ArrowRight size={16}/></button>
          {adminOpen && <div className="gallery-admin"><div className="admin-login"><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Administrator username"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Administrator password"/><button className="primary-button" onClick={loginAdmin}>Sign in</button></div><div className="admin-upload"><input value={uploadTitle} onChange={e=>setUploadTitle(e.target.value)} placeholder="Photo title"/><input value={uploadCaption} onChange={e=>setUploadCaption(e.target.value)} placeholder="Caption"/><select value={uploadCategory} onChange={e=>setUploadCategory(e.target.value)}>{['Lifestyle','Hobbies','Favorite memories','Cars and automobiles','Technology','Travel','Gaming','Photography','Special moments'].map(v=><option key={v}>{v}</option>)}</select><input type="file" accept="image/*,video/*" onChange={e=>setUploadFile(e.target.files?.[0] || null)}/><button className="primary-button" onClick={uploadPicture}>Upload media</button><p>{uploadMessage}</p></div></div>}
        </section>

        <section className="section resume-section" id="resume">
          <div className="section-label"><span>04</span> Resume</div>
          <div className="resume-grid"><div><p className="eyebrow">Professional foundation</p><h2>Always growing,<br /><em>always building.</em></h2></div><div className="resume-content"><h3>Skills & Focus</h3>{skills.map(s => <div className="resume-item" key={s}><Code2 size={18}/><span>{s}</span></div>)}</div></div>
        </section>

        <section className="section loans-section" id="loans">
          <div className="section-label"><span>05</span> Private Tools</div>
          <div className="loan-card"><div><BriefcaseBusiness /><p className="eyebrow">Administrator only</p><h2>Loan Agreement<br /><em>Manager</em></h2></div><div><p>Create, review, sign, and track personal loan agreements from a protected dashboard.</p><button className="text-button" onClick={() => window.open('https://wadley-eugene-api.onrender.com/docs', '_blank')}>Open secure dashboard <ArrowRight size={16}/></button></div></div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="section-label"><span>06</span> Contact</div>
          <div className="contact-grid"><div><p className="eyebrow">Let's create something</p><h2>Have an idea?<br /><em>Let's talk.</em></h2></div><div className="contact-panel"><p>I'm always open to learning opportunities, collaborations, and conversations about technology.</p><a className="contact-link" href="mailto:"><Mail size={19}/> Add your professional email <ArrowRight size={18}/></a><a className="contact-link" href="#"><Code2 size={19}/> Add your GitHub <ArrowRight size={18}/></a></div></div>
        </section>
      </main>

      <footer><button className="brand footer-brand" onClick={() => scrollTo('home')}><span>WE</span></button><p>© {new Date().getFullYear()} Wadley Eugene</p><div><span>Designed with purpose.</span><Heart size={14}/></div></footer>
    </div>
  )
}

export default App
