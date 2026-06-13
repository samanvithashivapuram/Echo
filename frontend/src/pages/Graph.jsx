import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'

import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import Layout from '../components/Layout.jsx'
import PageTransition from '../components/PageTransition.jsx'
import { useEcho } from '../context/EchoContext.jsx'
import useIntroGenerator from '../hooks/useIntroGenerator'

function Graph() {
  const containerRef = useRef(null)
  const { currentParticipant, eventData, recommendations, introMessages } = useEcho()
  const { generateIntro } = useIntroGenerator()
  const [hoveredNode, setHoveredNode] = useState(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })
  const [selectedNode, setSelectedNode] = useState(null)
  const [graphSize, setGraphSize] = useState({ width: 0, height: 0 })
  const [nodes, setNodes] = useState([])
  const [links, setLinks] = useState([])

  useEffect(() => {
    if (!containerRef.current) {
      return undefined
    }

    const element = containerRef.current
    const observer = new ResizeObserver(() => {
      setGraphSize({
        width: element.clientWidth,
        height: element.clientHeight,
      })
    })

    setGraphSize({
      width: element.clientWidth,
      height: element.clientHeight,
    })
    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  const graphData = useMemo(() => {
    const baseParticipants = eventData?.participants ?? []
    const speakers = eventData?.speakers ?? []
    const participantMatches = recommendations?.participant_matches ?? []

    const participantNodes = baseParticipants.map((participant) => ({
      id: participant.id,
      name: participant.name,
      role: participant.role,
      college_or_company: participant.college_or_company,
      type: 'participant',
      isRecommended: participantMatches.some((match) => match.id === participant.id),
      reasoning:
        participantMatches.find((match) => match.id === participant.id)?.reasoning ?? '',
    }))

    const currentNode = currentParticipant
      ? [
          {
            id: currentParticipant.id,
            name: currentParticipant.name,
            role: currentParticipant.role,
            college_or_company: currentParticipant.college_or_company,
            type: 'current',
          },
        ]
      : []

    const speakerNodes = speakers.map((speaker) => ({
      id: speaker.id,
      name: speaker.name,
      role: speaker.session_title,
      college_or_company: speaker.bio,
      type: 'speaker',
    }))

    const nodeMap = [...participantNodes, ...currentNode, ...speakerNodes].reduce(
      (accumulator, node) => {
        accumulator[node.id] = node
        return accumulator
      },
      {},
    )

    const links = currentParticipant
      ? participantMatches.map((match) => ({
          source: currentParticipant.id,
          target: match.id,
          reasoning: match.reasoning,
        }))
      : []

    return {
      nodes: Object.values(nodeMap),
      links,
    }
  }, [currentParticipant, eventData, recommendations])

  useEffect(() => {
    if (!graphData.nodes.length) return;

    const width = graphSize.width || 800;
    const height = graphSize.height || 600;

    const initializedNodes = graphData.nodes.map((node) => {
      let x = width / 2 + (Math.random() - 0.5) * 100;
      let y = height / 2 + (Math.random() - 0.5) * 100;

      if (node.type === 'current') {
        x = width / 2;
        y = height / 2;
      } else if (node.type === 'speaker') {
        const angle = Math.random() * Math.PI * 2;
        x = width / 2 + Math.cos(angle) * 220;
        y = height / 2 + Math.sin(angle) * 220;
      } else if (node.isRecommended) {
        const angle = Math.random() * Math.PI * 2;
        x = width / 2 + Math.cos(angle) * 120;
        y = height / 2 + Math.sin(angle) * 120;
      } else {
        const angle = Math.random() * Math.PI * 2;
        x = width / 2 + Math.cos(angle) * (150 + Math.random() * 150);
        y = height / 2 + Math.sin(angle) * (150 + Math.random() * 150);
      }

      return {
        ...node,
        x,
        y
      };
    });

    const initializedLinks = graphData.links.map((link) => ({
      ...link,
      sourceId: typeof link.source === 'object' ? link.source.id : link.source,
      targetId: typeof link.target === 'object' ? link.target.id : link.target
    }));

    // Simple spring layout simulation (120 ticks)
    let currentNodes = [...initializedNodes];

    for (let i = 0; i < 120; i++) {
      // 1. Repulsion force between all nodes
      for (let j = 0; j < currentNodes.length; j++) {
        for (let k = j + 1; k < currentNodes.length; k++) {
          const n1 = currentNodes[j];
          const n2 = currentNodes[k];
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const distSq = dx * dx + dy * dy || 1;
          const dist = Math.sqrt(distSq);
          
          const minDist = n1.type === 'current' || n2.type === 'current' ? 120 : 80;
          if (dist < minDist) {
            const force = (minDist - dist) * 0.05;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            
            if (n1.type !== 'current') {
              n1.x -= fx;
              n1.y -= fy;
            }
            if (n2.type !== 'current') {
              n2.x += fx;
              n2.y += fy;
            }
          }
        }
      }

      // 2. Attraction force along links
      initializedLinks.forEach((link) => {
        const source = currentNodes.find(n => n.id === link.sourceId);
        const target = currentNodes.find(n => n.id === link.targetId);
        if (source && target) {
          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const desiredDist = 120;
          const force = (dist - desiredDist) * 0.08;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          if (source.type !== 'current') {
            source.x += fx;
            source.y += fy;
          }
          if (target.type !== 'current') {
            target.x -= fx;
            target.y -= fy;
          }
        }
      });

      // 3. Gravity center force
      currentNodes.forEach((node) => {
        if (node.type === 'current') return;
        const dx = width / 2 - node.x;
        const dy = height / 2 - node.y;
        node.x += dx * 0.01;
        node.y += dy * 0.01;
      });
    }

    setNodes(currentNodes);
    setLinks(initializedLinks);
  }, [graphData, graphSize]);

  function getNodeAppearance(node) {
    if (node.type === 'current') {
      return { color: '#5b5ce6', size: 10 }
    }

    if (node.type === 'participant') {
      return node.isRecommended
        ? { color: '#8b8df0', size: 7 }
        : { color: '#e7e7e7', size: 5 }
    }

    if (node.type === 'speaker') {
      return { color: '#fca5a5', size: 7 }
    }
    return { color: '#e7e7e7', size: 5 }
  }

  function handleMouseMove(event) {
    if (!containerRef.current) {
      return
    }

    const rect = containerRef.current.getBoundingClientRect()
    setTooltipPosition({
      x: event.clientX - rect.left + 14,
      y: event.clientY - rect.top + 14,
    })
  }

  const selectedIntro = selectedNode ? introMessages[selectedNode.id] : null

  return (
    <Layout>
      <PageTransition className="relative px-4 py-8 md:px-8">
        {!currentParticipant || !recommendations?.participant_matches?.length ? (
          <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
            <Card className="max-w-xl">
              <p className="text-base leading-relaxed text-primary">
                Complete your profile to see your connections appear.
              </p>
            </Card>
          </div>
        ) : (
          <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="relative h-[calc(100vh-8rem)] overflow-hidden rounded-2xl border border-border bg-[#fafaf8]"
          >
            <svg width={graphSize.width} height={graphSize.height} className="w-full h-full select-none">
              {/* Render links */}
              {links.map((link, idx) => {
                const source = nodes.find(n => n.id === link.sourceId);
                const target = nodes.find(n => n.id === link.targetId);
                if (!source || !target) return null;
                return (
                  <line
                    key={idx}
                    x1={source.x}
                    y1={source.y}
                    x2={target.x}
                    y2={target.y}
                    stroke="rgba(91, 92, 230, 0.25)"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Render nodes */}
              {nodes.map((node) => {
                const appearance = getNodeAppearance(node);
                const isSelected = selectedNode?.id === node.id;
                
                return (
                  <g
                    key={node.id}
                    className="cursor-pointer"
                    onClick={() => {
                      if (node.type === 'participant' && node.isRecommended) {
                        setSelectedNode(node);
                      }
                    }}
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    {/* Outer glow/pulse for current node */}
                    {node.type === 'current' && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={appearance.size + 8}
                        fill="rgba(91, 92, 230, 0.15)"
                        className="animate-pulse"
                      />
                    )}

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={appearance.size}
                      fill={appearance.color}
                      stroke={isSelected ? '#171717' : '#ffffff'}
                      strokeWidth={2}
                      className="transition-all duration-200"
                    />

                    <text
                      x={node.x}
                      y={node.y + appearance.size + 14}
                      textAnchor="middle"
                      className="text-[11px] font-semibold tracking-tight fill-[#171717]"
                    >
                      {node.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            <AnimatePresence>
              {hoveredNode ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    left: tooltipPosition.x,
                    top: tooltipPosition.y,
                  }}
                  className="pointer-events-none absolute z-20 min-w-[220px] rounded-xl border border-border bg-surface/95 p-3 text-sm text-primary shadow-premium backdrop-blur-md"
                >
                  <div className="font-semibold">{hoveredNode.name}</div>
                  <div className="mt-1 text-secondary">{hoveredNode.role}</div>
                  <div className="mt-1 text-secondary">
                    {hoveredNode.college_or_company}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <AnimatePresence>
              {selectedNode ? (
                <motion.aside
                  initial={{ x: '100%', opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: '100%', opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="absolute inset-y-0 right-0 z-30 w-full max-w-md border-l border-border bg-surface/95 p-6 backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold text-primary">
                        {selectedNode.name}
                      </h2>
                      <p className="mt-2 text-sm text-secondary">
                        {selectedNode.role} · {selectedNode.college_or_company}
                      </p>
                    </div>
                    <Button variant="ghost" onClick={() => setSelectedNode(null)}>
                      Close
                    </Button>
                  </div>

                  <div className="mt-8 space-y-6">
                    <div>
                      <div className="text-sm font-medium uppercase tracking-wide text-secondary">
                        Why you&apos;re connected
                      </div>
                      <p className="mt-3 text-base leading-relaxed text-primary">
                        {selectedNode.reasoning ||
                          'This node is part of your event context.'}
                      </p>
                    </div>

                    {selectedNode.type === 'participant' ? (
                      <div className="space-y-4">
                        {selectedIntro?.data?.message ? (
                          <div className="rounded-xl border border-border bg-background/70 p-4">
                            <div className="text-xs uppercase tracking-wide text-secondary">
                              Intro message
                            </div>
                            <p className="mt-3 text-base leading-relaxed text-primary">
                              {selectedIntro.data.message}
                            </p>
                          </div>
                        ) : (
                          <Button
                            onClick={() =>
                              generateIntro(selectedNode, selectedNode.reasoning)
                            }
                            disabled={selectedIntro?.loading}
                          >
                            {selectedIntro?.loading
                              ? 'Writing your intro...'
                              : 'Generate intro →'}
                          </Button>
                        )}
                        {selectedIntro?.error ? (
                          <div className="rounded-lg border border-accent/20 bg-accent/10 p-4 text-sm text-primary">
                            ECHO couldn&apos;t connect to AI right now. Please try again.
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </motion.aside>
              ) : null}
            </AnimatePresence>
          </div>
        )}
      </PageTransition>
    </Layout>
  )
}

export default Graph
