import Backdrop from './components/layout/Backdrop.jsx'
import Nav from './components/layout/Nav.jsx'
import Hero from './components/hero/Hero.jsx'
import ProjectPopup from './components/projects/ProjectPopup.jsx'
import Playground from './components/playground/Playground.jsx'
import Research from './components/research/Research.jsx'
import Projects from './components/projects/Projects.jsx'
import Background from './components/background/Background.jsx'
import Contact from './components/contact/Contact.jsx'
import Footer from './components/layout/Footer.jsx'

export default function App() {
  return (
    <div className="page">
      <Backdrop />
      <Nav />
      <main>
        <Hero />
        <Projects />
        <Playground />
        <Research />
        <Background />
        <Contact />
      </main>
      <Footer />
      <ProjectPopup />
    </div>
  )
}
