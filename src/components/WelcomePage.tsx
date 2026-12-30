import { SignInButton, SignUpButton } from "@clerk/react";
import { ArrowRight, Bell, Check, CheckCircle2, Circle, Cloud, Clock3, FileText, LayoutDashboard, ListTodo, MessageCircle, Search, ShieldCheck, Users } from "lucide-react";
import desk from "../assets/photography/sunlit-desk.webp";
import studio from "../assets/photography/studio-window.webp";
import "./welcome.css";

const features = [
  { icon: ListTodo, title: "A clear plan, every day.", text: "Personal tasks and project boards. Everything has its place." },
  { icon: Users, title: "Good work happens together.", text: "Share files, discuss ideas, and make decisions right inside a task." },
  { icon: Bell, title: "One step ahead of deadlines.", text: "Know what needs attention with in-app updates and optional email reminders." },
];
const lanes = [
  { status: "todo", title: "To do", icon: Circle, task: "Plan the customer journey", tag: "High", image: studio, detail: "Map a thoughtful first impression.", initials: "EM" },
  { status: "progress", title: "In progress", icon: Clock3, task: "Build the product homepage", tag: "High", image: desk, detail: "Bring the new direction to life.", initials: "JL" },
  { status: "review", title: "In review", icon: Search, task: "Review the launch content", tag: "Medium", detail: "A final look before the big day.", initials: "SK" },
  { status: "done", title: "Done", icon: CheckCircle2, task: "Agree on the project plan", tag: "Medium", detail: "A shared direction. A great start.", initials: "EM" },
];

function WorkspacePreview() {
  return <figure className="welcome-preview" id="welcome-preview" aria-label="An example workspace in CloudTask Pro">
    <div className="welcome-demo" aria-hidden="true">
      <aside className="welcome-demo-sidebar">
        <div className="welcome-demo-brand"><Cloud size={20}/><span>CloudTask <b>Pro</b></span></div>
        <small>YOUR WORKSPACE</small>
        <div className="welcome-demo-menu is-selected"><LayoutDashboard size={16}/><span>Workspaces</span></div>
        <div className="welcome-demo-menu"><ListTodo size={16}/><span>My tasks</span></div>
        <div className="welcome-demo-menu"><Users size={16}/><span>Profile</span></div>
        <div className="welcome-demo-sync"><CheckCircle2 size={14}/> Live sync</div>
      </aside>
      <div className="welcome-demo-main">
        <div className="welcome-demo-top"><span>Workspace <i>/</i> <b>Projects</b></span><span className="welcome-demo-account"><Bell size={16}/><i>EM</i><b>Your workspace</b></span></div>
        <div className="welcome-demo-content">
          <div className="welcome-demo-heading"><div><small>LET'S MAKE SOMETHING GREAT</small><h2>Website launch</h2><p>A little focus. A lot of progress.</p></div><span className="welcome-demo-new">+ New task</span></div>
          <div className="welcome-demo-stats">
            <div><ListTodo size={16}/><span>Total tasks</span><strong>12</strong></div>
            <div><Clock3 size={16}/><span>In progress</span><strong>3</strong></div>
            <div><CheckCircle2 size={16}/><span>Completed</span><strong>3</strong></div>
            <div><ShieldCheck size={16}/><span>Progress</span><strong>25%<i><span/></i></strong></div>
          </div>
          <div className="welcome-demo-toolbar"><span><Search size={14}/> Search tasks...</span><small><Users size={14}/> Your team, in sync</small></div>
          <div className="welcome-demo-board">{lanes.map(({status,title,icon:Icon,task,tag,image,detail,initials})=><div className={`welcome-demo-lane is-${status}`} key={status}>
            <h3><Icon size={14}/>{title}<span>3</span></h3>
            <div className="welcome-demo-task">
              {image&&<img src={image} alt="" width="360" height="180" loading="lazy"/>}
              <div className="welcome-demo-task-copy"><span className={`welcome-demo-tag ${tag==='High'?'is-high':''}`}>{tag}</span><h4>{task}</h4><p>{detail}</p><div className="welcome-demo-task-foot"><span><MessageCircle size={12}/> 2 <FileText size={12}/> 1</span><i>{initials}</i></div></div>
            </div>
            <div className="welcome-demo-more"><span/><span/></div>
          </div>)}</div>
        </div>
      </div>
    </div>
    <figcaption><span/> A look inside CloudTask Pro <span className="welcome-caption-divider">/</span> Example workspace</figcaption>
  </figure>;
}

/** Public presentation only. Clerk owns authentication and the return destination. */
export default function WelcomePage({ returnTo }: { returnTo: string }) {
  return <div className="landing welcome">
    <a className="welcome-skip" href="#welcome-main">Skip to main content</a>
    <div className="welcome-atmosphere" aria-hidden="true">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><g fill="none">{Array.from({length:45},(_,i)=><path key={i} d={`M ${-270+i*7} ${220+i*3} C ${390+i*2} ${-200+i*8}, ${570-i*3} ${1190-i*4}, ${1670+i*7} ${440+i*6}`} />)}</g></svg>
    </div>
    <header className="welcome-header">
      <a className="welcome-brand" href="/" aria-label="CloudTask Pro - Home"><span className="welcome-brand-icon"><Cloud size={23} aria-hidden="true"/></span><span>CloudTask <strong>Pro</strong></span></a>
      <nav aria-label="About CloudTask Pro"><a href="#welcome-start" className="welcome-nav-home">Overview</a><a href="#welcome-features">Features</a><a href="#welcome-workflow">How it works</a></nav>
      <SignInButton mode="modal" forceRedirectUrl={returnTo}><button className="ui-button welcome-signin">Sign in <ArrowRight size={15} aria-hidden="true"/></button></SignInButton>
    </header>
    <main id="welcome-main" tabIndex={-1}>
      <section className="welcome-hero" aria-labelledby="welcome-title">
        <div className="welcome-intro" id="welcome-start">
          <p className="welcome-eyebrow"><span/> LESS BUSYWORK. MORE POSSIBILITY.</p>
          <h1 id="welcome-title">A clearer day.<br/>A more <em>connected team.</em></h1>
          <p className="welcome-description">Bring your projects, conversations, and deadlines together.<br className="welcome-desktop-break"/> Make room for the work that matters.</p>
          <div className="landing-actions welcome-actions">
            <SignUpButton mode="modal" forceRedirectUrl={returnTo}><button className="ui-button ui-primary">Create account <ArrowRight size={17} aria-hidden="true"/></button></SignUpButton>
            <a className="ui-button ui-secondary" href="#welcome-preview">Explore workspace <LayoutDashboard size={16} aria-hidden="true"/></a>
          </div>
          <ul className="welcome-benefits" aria-label="Highlights"><li><Check size={14} aria-hidden="true"/> Personal & team projects</li><li><Check size={14} aria-hidden="true"/> Live sync</li><li><Check size={14} aria-hidden="true"/> A place for every task</li></ul>
        </div>
        <WorkspacePreview/>
      </section>
      <section className="welcome-features" id="welcome-features" aria-labelledby="welcome-features-title">
        <div className="welcome-section-heading"><p className="welcome-section-label">LESS FRICTION. MORE FLOW.</p><h2 id="welcome-features-title">Everything you need.<br/><em>Room to breathe.</em></h2></div>
        <div className="welcome-feature-grid">{features.map(({icon:Icon,title,text})=><article className="welcome-feature" key={title}><span className="welcome-feature-icon"><Icon size={23} aria-hidden="true"/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section className="welcome-workflow" id="welcome-workflow" aria-labelledby="welcome-workflow-title"><div><p className="welcome-section-label">A SIMPLE START</p><h2 id="welcome-workflow-title">From an idea to <em>done.</em></h2></div><ol><li><span>01</span><strong>Create your workspace</strong><p>A home for your team and projects.</p></li><li><span>02</span><strong>Make a plan together</strong><p>Add tasks, owners, and due dates.</p></li><li><span>03</span><strong>Keep moving forward</strong><p>Review progress, share the next step.</p></li></ol></section>
    </main>
    <footer className="welcome-footer"><span><Cloud size={18} aria-hidden="true"/> CloudTask Pro</span><p>Your work, connected.</p><a href="#welcome-start">Make room for better work <ArrowRight size={14} aria-hidden="true"/></a></footer>
  </div>;
}
