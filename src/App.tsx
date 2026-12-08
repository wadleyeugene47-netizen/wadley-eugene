import { useEffect, useState, lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Mail, Menu, X, Code2, MapPin, UserRound, Gamepad2, Car } from 'lucide-react'
const World = lazy(() => import('./World'))
import './Gaming.css'

const API = 'https://wadley-eugene-api.onrender.com'
const GITHUB = 'https://github.com/wadleyeugene47-netizen'

type Repo = { name:string; html_url:string; description:string|null; homepage:string|null; language:string|null; stargazers_count:number; forks_count:number }
type GalleryItem = { id:number; title:string; caption:string; filename:string; category:string }

const skills = [
  { name:'Python', icon:Code2, detail:'Scripting, automation, and backend fundamentals.' },
  { name:'HTML', icon:Code2, detail:'Semantic pages and accessible document structure.' },
  { name:'CSS', icon:Code2, detail:'Responsive layouts and modern visual systems.' },
  { name:'Flask', icon:Code2, detail:'Python web applications and API foundations.' },
  { name:'Software Development', icon:Code2, detail:'Problem-solving and learning through code.' },
]

const gallery = [
  { title:'Lifestyle', icon:UserRound, caption:'Everyday moments and personal experiences.' },
  { title:'Cars & Automobiles', icon:Car, caption:'Automotive design and culture.' },
  { title:'Gaming', icon:Gamepad2, caption:'Games, worlds, and memorable challenges.' },
  { title:'Photography', icon:MapPin, caption:'Places and perspectives worth remembering.' },
]

function App() {
  const [menuOpen,setMenuOpen] = useState(false)
  const [scrolled,setScrolled] = useState(false)
  const [repos,setRepos] = useState<Repo[]>([])
  const [profile,setProfile] = useState({followers:0,following:0,public_repos:0,avatar_url:'',bio:''})
  const [galleryItems,setGalleryItems] = useState<GalleryItem[]>([])
  const [cursor,setCursor] = useState({x:-100,y:-100})
  const [adminOpen,setAdminOpen] = useState(false)
  const [username,setUsername] = useState('')
  const [password,setPassword] = useState('')
  const [token,setToken] = useState('')
  const [uploadTitle,setUploadTitle] = useState('')
  const [uploadCaption,setUploadCaption] = useState('')
  const [uploadCategory,setUploadCategory] = useState('Lifestyle')
  const [uploadFile,setUploadFile] = useState<File|null>(null)
  const [uploadMessage,setUploadMessage] = useState('')

  useEffect(() => {
    const scroll=()=>setScrolled(window.scrollY>24)
    const mouse=(event:MouseEvent)=>setCursor({x:event.clientX,y:event.clientY})
    window.addEventListener('scroll',scroll); window.addEventListener('mousemove',mouse)
    fetch('https://api.github.com/users/wadleyeugene47-netizen').then(r=>r.ok?r.json():null).then(data=>data&&setProfile({followers:data.followers,following:data.following,public_repos:data.public_repos,avatar_url:data.avatar_url,bio:data.bio||''})).catch(()=>{})
    fetch('https://api.github.com/users/wadleyeugene47-netizen/repos?per_page=100&sort=updated').then(r=>r.ok?r.json():[]).then(data=>setRepos(Array.isArray(data)?data:[])).catch(()=>setRepos([]))
    fetch(`${API}/api/gallery`).then(r=>r.ok?r.json():[]).then(setGalleryItems).catch(()=>setGalleryItems([]))
    return()=>{window.removeEventListener('scroll',scroll);window.removeEventListener('mousemove',mouse)}
  },[])

  const scrollTo=(id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:'smooth'});setMenuOpen(false)}
  const loginAdmin=async()=>{setUploadMessage('Signing in...');const r=await fetch(`${API}/api/admin/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});if(!r.ok){setUploadMessage('Incorrect credentials');return}const d=await r.json();setToken(d.token);setUploadMessage('Authenticated')}
  const uploadPicture=async()=>{if(!token){setUploadMessage('Sign in first');return}if(!uploadFile){setUploadMessage('Choose a file');return}const form=new FormData();form.append('file',uploadFile);const params=new URLSearchParams({title:uploadTitle||'Personal media',caption:uploadCaption,category:uploadCategory});const r=await fetch(`${API}/api/admin/gallery?${params}`,{method:'POST',headers:{Authorization:`Bearer ${token}`},body:form});if(!r.ok){setUploadMessage('Upload failed');return}setUploadMessage('Upload successful');setGalleryItems(await fetch(`${API}/api/gallery`).then(r=>r.json()));setUploadFile(null)}

  const stars=repos.reduce((total,repo)=>total+repo.stargazers_count,0)
  const topLanguage=repos.reduce<Record<string,number>>((counts,repo)=>{if(repo.language)counts[repo.language]=(counts[repo.language]||0)+1;return counts},{})
  const languageNames=Object.entries(topLanguage).sort((a,b)=>b[1]-a[1]).slice(0,5)

  return(
    <div className="game-shell">
      <div className="cursor-glow" style={{left:cursor.x,top:cursor.y}} />
      <div className="noise" />
      <nav className={scrolled?'game-nav scrolled':'game-nav'}>
        <button className="game-brand" onClick={()=>scrollTo('home')}><span>WE</span><small>// SYSTEM ONLINE</small></button>
        <div className={menuOpen?'game-links open':'game-links'}>
          {[['Home','home'],['Profile','profile'],['Skills','skills'],['Projects','projects'],['My World','world'],['Gallery','gallery'],['Contact','contact']].map(([label,id])=><button key={id} onClick={()=>scrollTo(id)}>{label}</button>)}
        </div>
        <button className="mobile-menu" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen?<X/>:<Menu/>}</button>
      </nav>

      <main>
        <section className="hero-game" id="home">
          <div className="hero-grid"/><div className="energy-orb orb-a"/><div className="energy-orb orb-b"/>
          <motion.div className="hero-text" initial={{opacity:0,x:-40}} animate={{opacity:1,x:0}} transition={{duration:1}}>
            <div className="system-label"><i/> DEVELOPER NODE // 001</div>
            <h1><span>WADLEY</span><strong>EUGENE</strong></h1>
            <p className="role"><span>SOFTWARE</span> DEVELOPER</p>
            <blockquote>“Building digital experiences, one line of code at a time.”</blockquote>
            <div className="hero-buttons">
              <button className="neon-button" onClick={()=>scrollTo('projects')}><span>EXPLORE MY WORLD</span><ArrowRight/></button>
              <a className="circle-button" href={GITHUB} target="_blank" rel="noreferrer" aria-label="Open GitHub"><Code2/></a>
            </div>
          </motion.div>
          <motion.div className="world-view" initial={{opacity:0,scale:.85}} animate={{opacity:1,scale:1}} transition={{duration:1.2}}>
            <Suspense fallback={<div className="world-loading"/>}><World/></Suspense><div className="portrait-core"><img src={profile.avatar_url||'https://github.com/wadleyeugene47-netizen.png'} alt="Wadley Eugene"/><span className="scanline"/></div>
            <div className="hud hud-left"><small>STATUS</small><strong>LEARNING</strong></div><div className="hud hud-right"><small>LEVEL</small><strong>01 // ASPIRING</strong></div>
          </motion.div>
          <button className="scroll-rail" onClick={()=>scrollTo('profile')}><span>SCROLL TO INITIALIZE</span><i/></button>
        </section>

        <section className="game-section profile-section" id="profile">
          <div className="section-index"><span>01</span><p>PLAYER PROFILE</p></div>
          <div className="profile-grid"><motion.div className="profile-code" initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}} viewport={{once:true}}><div className="code-header"><i/><i/><i/><span>profile.txt</span></div><pre><b>NAME</b> = "Wadley Eugene"{`\n`}<b>CLASS</b> = "Software Developer"{`\n`}<b>PASSION</b> = "Code & Creativity"{`\n`}<b>STATUS</b> = "Always Learning"</pre></motion.div><motion.div className="profile-copy" initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}}><p className="kicker">IDENTITY // ABOUT ME</p><h2>I build. I learn.<br/><em>I evolve.</em></h2><p>I’m Wadley Eugene, an aspiring software developer passionate about programming, technology, creativity, automation, and building digital products.</p><p>I enjoy learning new technologies, solving problems, experimenting with code, and turning ideas into real projects.</p></motion.div></div>
        </section>

        <section className="game-section skills-section" id="skills">
          <div className="section-index"><span>02</span><p>TECHNOLOGY LOADOUT</p></div>
          <div className="section-title"><p>ACTIVE MODULES</p><h2>SKILL <em>PROTOCOL</em></h2></div>
          <div className="skills-grid">{skills.map(({name,icon:Icon,detail},i)=><motion.article className="skill-node" key={name} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} transition={{delay:i*.06}} viewport={{once:true}}><div className="node-top"><span>0{i+1}</span><i/></div><Icon/><h3>{name}</h3><p>{detail}</p><div className="node-bar"><span style={{width:`${[72,68,64,58,55,52,48][i]}%`}}/></div></motion.article>)}</div>
        </section>

        <section className="game-section projects-section" id="projects">
          <div className="section-index"><span>03</span><p>ACTIVE MISSIONS</p></div>
          <div className="section-title"><p>PROJECT ARCHIVE</p><h2>SELECTED <em>MISSIONS</em></h2></div>
          <div className="mission-grid">
            <motion.article className="mission-card featured" initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}} viewport={{once:true}}><div className="mission-visual"><div className="target-ring"><Code2/></div><span>PYTHON // FLASK</span></div><div className="mission-info"><small>MISSION 001 // PERSONAL PROJECT</small><h3>TreatSpin</h3><p>A Python/Flask project. Repository details are available from GitHub; detailed features and screenshots can be added as the project grows.</p><div className="tag-row"><span>Python</span><span>Flask</span></div><button className="mission-link" onClick={()=>scrollTo('contact')}>VIEW STATUS <ArrowRight/></button></div></motion.article>
            {repos.filter(r=>r.name.toLowerCase()!=='wadley-eugene').slice(0,3).map((repo,i)=><motion.article className="mission-card repo-card" key={repo.name} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} transition={{delay:i*.08}} viewport={{once:true}}><div className="repo-head"><small>PUBLIC REPOSITORY // 0{i+2}</small><span>{repo.language||'Mixed'}</span></div><h3>{repo.name}</h3><p>{repo.description||'No repository description has been provided.'}</p><div className="repo-stats"><span>★ {repo.stargazers_count}</span><span>⑂ {repo.forks_count}</span></div><a href={repo.html_url} target="_blank" rel="noreferrer">OPEN REPOSITORY <ArrowRight/></a></motion.article>)}
          </div>
        </section>

        <section className="game-section github-section">
          <div className="section-index"><span>04</span><p>LIVE GITHUB TELEMETRY</p></div>
          <div className="stats-grid"><article><small>PUBLIC REPOSITORIES</small><strong>{profile.public_repos||repos.length||'—'}</strong></article><article><small>FOLLOWERS</small><strong>{profile.followers}</strong></article><article><small>FOLLOWING</small><strong>{profile.following}</strong></article><article><small>TOTAL STARS</small><strong>{stars}</strong></article></div>
          <div className="language-panel"><p>TOP LANGUAGES // LIVE</p>{languageNames.length?languageNames.map(([language,count])=><div className="language-row" key={language}><span>{language}</span><div><i style={{width:`${Math.max(12,count*25)}%`}}/></div><b>{count}</b></div>):<p className="fallback">GitHub language data is unavailable right now.</p>}</div>
        </section>

        <section className="game-section world-section" id="world">
          <div className="section-index"><span>05</span><p>MY DIGITAL WORLD</p></div>
          <div className="world-dashboard"><div className="level-panel"><small>CURRENT PERSONAL LEVEL</small><strong>LVL 01</strong><div className="xp"><i/></div><p>LEARNING EXPERIENCE // 48%</p></div><div className="badge-grid"><article><span>◎</span><h3>CURIOUS MIND</h3><p>Personal milestone</p></article><article><span>⌁</span><h3>CODE EXPLORER</h3><p>Personal milestone</p></article><article><span>△</span><h3>WORLD BUILDER</h3><p>Personal milestone</p></article></div></div>
        </section>

        <section className="game-section gallery-section" id="gallery">
          <div className="section-index"><span>06</span><p>PERSONAL ARCHIVE</p></div>
          <div className="section-title"><p>CAPTURED MOMENTS</p><h2>MY <em>WORLD</em></h2></div>
          <div className="gallery-grid">{galleryItems.length?galleryItems.map((item)=> <article className="gallery-card" key={item.id} style={{backgroundImage:`linear-gradient(180deg,transparent,rgba(5,8,10,.94)),url(${API}/api/media/${encodeURIComponent(item.filename)})`}}><div><small>{item.category}</small><h3>{item.title}</h3><p>{item.caption}</p></div></article>):gallery.map(({title,icon:Icon,caption},i)=><article className="gallery-card" key={title}><div className="gallery-icon"><Icon/></div><div><small>ARCHIVE // 0{i+1}</small><h3>{title}</h3><p>{caption}</p></div></article>)}</div>
          <button className="text-button gallery-toggle" onClick={()=>setAdminOpen(!adminOpen)}>PRIVATE MEDIA CONTROL <ArrowRight/></button>
          {adminOpen&&<div className="gallery-admin"><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Administrator username"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/><button onClick={loginAdmin}>AUTHENTICATE</button><input value={uploadTitle} onChange={e=>setUploadTitle(e.target.value)} placeholder="Media title"/><input value={uploadCaption} onChange={e=>setUploadCaption(e.target.value)} placeholder="Caption"/><select value={uploadCategory} onChange={e=>setUploadCategory(e.target.value)}>{['Lifestyle','Hobbies','Favorite memories','Cars and automobiles','Technology','Travel','Gaming','Photography','Special moments'].map(v=><option key={v}>{v}</option>)}</select><input type="file" accept="image/*,video/*" onChange={e=>setUploadFile(e.target.files?.[0]||null)}/><button onClick={uploadPicture}>UPLOAD MEDIA</button><p>{uploadMessage}</p></div>}
        </section>

        <section className="game-section contact-section" id="contact">
          <div className="section-index"><span>07</span><p>OPEN COMMUNICATION</p></div>
          <div className="contact-grid"><motion.div initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}} viewport={{once:true}}><p className="kicker">TRANSMISSION CHANNEL</p><h2>START A <em>CONNECTION</em></h2></motion.div><div className="contact-links"><a href="mailto:wadleyeugene43@gmail.com"><Mail/><span><small>EMAIL</small>wadleyeugene43@gmail.com</span><ArrowRight/></a><a href={GITHUB} target="_blank" rel="noreferrer"><Code2/><span><small>GITHUB</small>wadleyeugene47-netizen</span><ArrowRight/></a><a href="https://www.fiverr.com/wadley_eug" target="_blank" rel="noreferrer"><Code2/><span><small>FIVERR</small>wadley_eug</span><ArrowRight/></a></div></div>
        </section>
      </main>
      <footer><button className="game-brand" onClick={()=>scrollTo('home')}><span>WE</span></button><p>© {new Date().getFullYear()} WADLEY EUGENE // DIGITAL WORLD</p><button onClick={()=>scrollTo('home')}>RETURN TO TOP ↑</button></footer>
    </div>
  )
}

export default App
