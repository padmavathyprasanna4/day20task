import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./Task.css";

/** Helper: always render portals into #portal-root */
function Portal({ children }) {
  const root = document.getElementById("portal-root");
  return root ? createPortal(children, root) : null;
}

/** Task 13: Reusable Portal HOC */
function withPortal(Component) {
  return function WithPortalWrapper(props) {
    return (
      <Portal>
        <Component {...props} />
      </Portal>
    );
  };
}

/** Small shared overlay + box */
function PortalShell({
  title,
  overlayClass = "overlay-dark",
  onClose,
  children,
  stopCloseInside = true,
  animate = false,
  isClosing = false,
  onAnimationEnd,
  extraBoxClass = "",
}) {
  return (
    <Portal>
      <div className={`portal-overlay ${overlayClass}`} onClick={onClose}>
        <div
          className={[
            "portal-box",
            extraBoxClass,
            animate ? (isClosing ? "anim-out" : "anim-in") : "",
          ].join(" ")}
          onAnimationEnd={onAnimationEnd}
          onClick={(e) => (stopCloseInside ? e.stopPropagation() : null)}
        >
          <div className="portal-header">
            <strong>{title}</strong>
            <button className="close-x" onClick={onClose} aria-label="Close">
              ✖
            </button>
          </div>
          {children}
        </div>
      </div>
    </Portal>
  );
}

/** Task 13 demo component (wrapped by HOC) */
function HOCNotice({ onClose }) {
  return (
    <div className="portal-overlay overlay-purple" onClick={onClose}>
      <div className="portal-box" onClick={(e) => e.stopPropagation()}>
        <div className="portal-header">
          <strong>Task 13: HOC Portal Component</strong>
          <button className="close-x" onClick={onClose}>
            ✖
          </button>
        </div>
        <p className="small">
          This dialog is rendered by a <b>Higher-Order Component</b> that wraps a component in a portal.
        </p>
      </div>
    </div>
  );
}
const HOCNoticePortal = withPortal(HOCNotice);

export default function Task() {
  // Task 2: basic portal toggle
  const [basicOpen, setBasicOpen] = useState(false);

  // Task 3/6: portal modal (with click outside)
  const [modalOpen, setModalOpen] = useState(false);

  // Task 4: custom style portal
  const [styledOpen, setStyledOpen] = useState(false);

  // Task 5: event bubbling
  const [bubbleLog, setBubbleLog] = useState([]);

  // Task 7: nested portals
  const [outerOpen, setOuterOpen] = useState(false);
  const [innerOpen, setInnerOpen] = useState(false);

  // Task 8: form in portal
  const [formOpen, setFormOpen] = useState(false);
  const [formResult, setFormResult] = useState("");

  // Task 9: multiple portals
  const [toastA, setToastA] = useState(false);
  const [toastB, setToastB] = useState(false);

  // Task 10: tooltip portal
  const [tipOpen, setTipOpen] = useState(false);
  const [tipPos, setTipPos] = useState({ x: 0, y: 0 });

  // Task 11: animation mount/unmount
  const [animOpen, setAnimOpen] = useState(false);
  const [animClosing, setAnimClosing] = useState(false);

  // Task 12: useRef in portal
  const [refOpen, setRefOpen] = useState(false);
  const inputRef = useRef(null);

  // Task 13: HOC portal
  const [hocOpen, setHocOpen] = useState(false);

  // 3 overlay colors for light styling variety
  const overlayThemes = useMemo(
    () => ["overlay-dark", "overlay-blue", "overlay-purple"],
    []
  );
  const randomOverlay = () =>
    overlayThemes[Math.floor(Math.random() * overlayThemes.length)];

  // Task 12: focus input when portal opens
  useEffect(() => {
    if (refOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 0);
      return () => clearTimeout(t);
    }
  }, [refOpen]);

  // Task 11: animate close (keep mounted until animation ends)
  const closeAnimated = () => {
    setAnimClosing(true);
  };
  const onAnimEnd = () => {
    if (animClosing) {
      setAnimOpen(false);
      setAnimClosing(false);
    }
  };

  // Task 5: bubbling demo handlers
  const addLog = (msg) =>
    setBubbleLog((prev) => [`${new Date().toLocaleTimeString()} — ${msg}`, ...prev].slice(0, 6));

  // Tooltip mouse handlers
  const onTipMove = (e) => setTipPos({ x: e.clientX + 12, y: e.clientY + 12 });

  // Form submit
  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "");
    setFormResult(`Submitted: name = "${name}"`);
    setFormOpen(false);
    e.currentTarget.reset();
  };

  return (
    <div className="task-page">
      <h1 className="task-title">React Portals — All Tasks (1–13)</h1>
      <p className="task-subtitle">
        Portal root used: <code>#portal-root</code> (in <code>index.html</code>)
      </p>

      <div className="grid">
        {/* 1. Introduction */}
        <div className="card">
          <h3>1) Introduction to Portals</h3>
          <p className="small">
            <b>React Portals</b> let you render a component’s UI into a different place in the DOM
            (outside the normal parent DOM tree), while keeping it in the same React component tree.
            They’re commonly used for <b>modals</b>, <b>tooltips</b>, <b>dropdowns</b>, and <b>toasts</b>
            to avoid issues with z-index, overflow, and stacking contexts.
          </p>
        </div>

        {/* 2. Basic portal setup */}
        <div className="card">
          <h3>2) Basic Portal Setup</h3>
          <div className="row">
            <button className="btn" onClick={() => setBasicOpen(true)}>
              Open Basic Portal
            </button>
            <button className="btn" onClick={() => setBasicOpen(false)}>
              Close
            </button>
          </div>

          {basicOpen && (
            <Portal>
              <div className="portal-stack">
                <div className="portal-toast">
                  <strong>Basic Portal</strong>
                  <p className="small" style={{ margin: "6px 0 0" }}>
                    This div is rendered outside the main DOM tree via <code>createPortal()</code>.
                  </p>
                </div>
              </div>
            </Portal>
          )}
        </div>

        {/* 3. Create Portal Modal */}
        <div className="card">
          <h3>3) Create Portal Modal</h3>
          <div className="row">
            <button className="btn" onClick={() => setModalOpen(true)}>
              Open Modal
            </button>
          </div>

          {modalOpen && (
            <PortalShell
              title="Portal Modal"
              overlayClass={randomOverlay()}
              onClose={() => setModalOpen(false)}
            >
              <p className="small">
                This modal is rendered in <code>#portal-root</code>.
              </p>
            </PortalShell>
          )}
        </div>

        {/* 4. CSS styling with portals */}
        <div className="card">
          <h3>4) CSS Styling with Portals</h3>
          <p className="small">
            Portal elements can have their own CSS classes (like <code>.custom-portal-accent</code>)
            without changing the parent component’s layout.
          </p>
          <button className="btn" onClick={() => setStyledOpen(true)}>
            Open Styled Portal
          </button>

          {styledOpen && (
            <PortalShell
              title="Styled Portal"
              overlayClass="overlay-blue"
              onClose={() => setStyledOpen(false)}
              extraBoxClass="custom-portal-accent"
            >
              <p className="small">
                This portal box has a custom accent border (CSS) and does not affect the parent card.
              </p>
            </PortalShell>
          )}
        </div>

        {/* 5. Event Bubbling */}
        <div className="card">
          <h3>5) Event Bubbling in Portals</h3>
          <p className="small">
            Even though the portal renders outside the parent DOM, React events still bubble through
            the React tree.
          </p>

          <div
            className="demo-parent"
            onClick={() => addLog("Parent clicked (React tree bubbling)")}
          >
            <div className="row">
              <button className="btn" onClick={() => addLog("Button inside parent clicked")}>
                Click Parent Area
              </button>
              <button className="btn" onClick={() => setBasicOpen(true)}>
                (Optional) Open Basic Portal
              </button>
            </div>

            <p className="code-note">Now click inside the portal bubble button below:</p>

            <Portal>
              <div className="portal-stack">
                <div className="portal-toast">
                  <strong>Portal Child</strong>
                  <div className="row" style={{ marginTop: 8 }}>
                    <button
                      className="btn"
                      onClick={() => addLog("Portal child clicked (then bubbles to parent)")}
                    >
                      Click Me
                    </button>
                  </div>
                  <p className="small" style={{ marginTop: 8 }}>
                    Clicking this triggers portal handler AND bubbles to parent handler.
                  </p>
                </div>
              </div>
            </Portal>

            <div style={{ marginTop: 10 }}>
              <strong className="small">Log:</strong>
              {bubbleLog.length === 0 ? (
                <p className="small">No clicks yet.</p>
              ) : (
                <ul className="small">
                  {bubbleLog.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* 6. Click outside detection */}
        <div className="card">
          <h3>6) Portal with Click Outside Detection</h3>
          <p className="small">
            Click outside the modal to close it (overlay click).
          </p>
          <button className="btn" onClick={() => setModalOpen(true)}>
            Open Click-Outside Modal
          </button>
        </div>

        {/* 7. Nested portals */}
        <div className="card">
          <h3>7) Nested Portals</h3>
          <div className="row">
            <button className="btn" onClick={() => setOuterOpen(true)}>
              Open Outer Portal
            </button>
          </div>

          {outerOpen && (
            <PortalShell
              title="Outer Portal"
              overlayClass="overlay-dark"
              onClose={() => {
                setOuterOpen(false);
                setInnerOpen(false);
              }}
            >
              <p className="small">
                This is the outer portal. Now open an inner portal from inside it.
              </p>
              <div className="row">
                <button className="btn" onClick={() => setInnerOpen(true)}>
                  Open Inner Portal
                </button>
                <button className="btn" onClick={() => setOuterOpen(false)}>
                  Close Outer
                </button>
              </div>

              {innerOpen && (
                <PortalShell
                  title="Inner Portal (Nested)"
                  overlayClass="overlay-purple"
                  onClose={() => setInnerOpen(false)}
                >
                  <p className="small">
                    This inner portal was triggered from inside the outer portal.
                  </p>
                </PortalShell>
              )}
            </PortalShell>
          )}
        </div>

        {/* 8. Form inside portal */}
        <div className="card">
          <h3>8) Form inside Portal</h3>
          <div className="row">
            <button className="btn" onClick={() => setFormOpen(true)}>
              Open Form Portal
            </button>
          </div>
          <p className="small" style={{ marginTop: 10 }}>
            Result: {formResult || "No submission yet."}
          </p>

          {formOpen && (
            <PortalShell
              title="Form Portal"
              overlayClass="overlay-blue"
              onClose={() => setFormOpen(false)}
            >
              <form onSubmit={handleSubmit}>
                <div className="row" style={{ marginBottom: 10 }}>
                  <label className="small">
                    Name:{" "}
                    <input
                      name="name"
                      required
                      style={{ padding: 8, borderRadius: 10, border: "1px solid #ccc" }}
                      placeholder="Type your name"
                    />
                  </label>
                </div>
                <div className="row">
                  <button className="btn" type="button" onClick={() => setFormOpen(false)}>
                    Cancel
                  </button>
                  <button className="btn" type="submit">
                    Submit
                  </button>
                </div>
              </form>
            </PortalShell>
          )}
        </div>

        {/* 9. Multiple portals */}
        <div className="card">
          <h3>9) Multiple Portals</h3>
          <p className="small">
            Two different portal components on the same page (two toasts).
          </p>
          <div className="row">
            <button className="btn" onClick={() => setToastA((v) => !v)}>
              Toggle Toast A
            </button>
            <button className="btn" onClick={() => setToastB((v) => !v)}>
              Toggle Toast B
            </button>
          </div>

          <Portal>
            {(toastA || toastB) && (
              <div className="portal-stack">
                {toastA && (
                  <div className="portal-toast">
                    <strong>Toast A</strong>
                    <p className="small" style={{ margin: "6px 0 0" }}>
                      First portal component.
                    </p>
                  </div>
                )}
                {toastB && (
                  <div className="portal-toast">
                    <strong>Toast B</strong>
                    <p className="small" style={{ margin: "6px 0 0" }}>
                      Second portal component.
                    </p>
                  </div>
                )}
              </div>
            )}
          </Portal>
        </div>

        {/* 10. Portal Tooltip */}
        <div className="card">
          <h3>10) Portal Tooltip</h3>
          <p className="small">Hover the text to show tooltip (rendered via portal).</p>

          <span
            style={{ textDecoration: "underline", cursor: "pointer" }}
            onMouseEnter={() => setTipOpen(true)}
            onMouseMove={onTipMove}
            onMouseLeave={() => setTipOpen(false)}
          >
            Hover over me
          </span>

          {tipOpen && (
            <Portal>
              <div className="tooltip" style={{ left: tipPos.x, top: tipPos.y }}>
                Tooltip via Portal ✅
              </div>
            </Portal>
          )}
        </div>

        {/* 11. Animation with portals */}
        <div className="card">
          <h3>11) Animation with Portals</h3>
          <div className="row">
            <button
              className="btn"
              onClick={() => {
                setAnimOpen(true);
                setAnimClosing(false);
              }}
            >
              Open Animated Modal
            </button>
            <button className="btn" onClick={closeAnimated} disabled={!animOpen}>
              Close (Animated)
            </button>
          </div>

          {animOpen && (
            <PortalShell
              title="Animated Portal"
              overlayClass="overlay-dark"
              onClose={closeAnimated}
              animate={true}
              isClosing={animClosing}
              onAnimationEnd={onAnimEnd}
            >
              <p className="small">
                This portal uses CSS keyframes for mount/unmount animation.
              </p>
            </PortalShell>
          )}
        </div>

        {/* 12. Accessing DOM nodes in portals */}
        <div className="card">
          <h3>12) Access DOM Nodes in Portals (useRef)</h3>
          <p className="small">
            Open the portal — the input will auto-focus using <code>useRef</code>.
          </p>
          <button className="btn" onClick={() => setRefOpen(true)}>
            Open Ref Portal
          </button>

          {refOpen && (
            <PortalShell
              title="useRef Portal"
              overlayClass="overlay-purple"
              onClose={() => setRefOpen(false)}
            >
              <p className="small">Input focuses automatically when opened:</p>
              <input
                ref={inputRef}
                placeholder="I am focused"
                style={{
                  width: "100%",
                  padding: 10,
                  borderRadius: 10,
                  border: "1px solid #ccc",
                }}
              />
            </PortalShell>
          )}
        </div>

        {/* 13. Reusable Portal Component (HOC) */}
        <div className="card">
          <h3>13) Reusable Portal Component (HOC)</h3>
          <p className="small">
            This uses a Higher-Order Component: <code>withPortal(Component)</code>
          </p>
          <button className="btn" onClick={() => setHocOpen(true)}>
            Open HOC Portal
          </button>

          {hocOpen && <HOCNoticePortal onClose={() => setHocOpen(false)} />}
        </div>
      </div>
    </div>
  );
}
