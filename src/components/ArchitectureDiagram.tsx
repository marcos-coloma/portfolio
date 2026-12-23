import { Boxes, Database, Laptop, Monitor, Server, Users } from 'lucide-react'
import { useCopy } from '../app/i18n'
import type { ProjectDiagram } from '../content/types'
import styles from './ArchitectureDiagram.module.css'

const icons = { client: Laptop, people: Users, database: Database, screen: Monitor, catalog: Boxes }

export function ArchitectureDiagram({ diagram }: { diagram: ProjectDiagram }) {
  const { t, translate } = useCopy()
  const { input, output, catalog } = diagram

  function node(area: keyof ProjectDiagram) {
    const item = diagram[area]
    const Icon = 'icon' in item ? icons[item.icon] : Server
    return (
      <div className={styles.node} data-node={area}>
        <Icon />
        <strong>{translate(item.name)}</strong>
        <span>{translate(item.role)}</span>
      </div>
    )
  }

  function channel(area: 'input' | 'output' | 'catalog') {
    const { via, twoWay } = diagram[area]
    return (
      <div className={styles.channel} data-channel={area} data-two-way={twoWay}>
        <span>{via}</span>
        <div className={styles.line} />
      </div>
    )
  }

  return (
    <figure className={styles.figure} aria-label={t('flow')}>
      <div className={styles.graph} aria-hidden="true">
        {node('input')}
        {channel('input')}
        {node('server')}
        {channel('output')}
        {node('output')}
        {channel('catalog')}
        {node('catalog')}
      </div>
      <ul className={styles.descriptions}>
        {[input, output, catalog].map((connection) => (
          <li key={connection.name.es}>{translate(connection.description)}</li>
        ))}
      </ul>
    </figure>
  )
}
