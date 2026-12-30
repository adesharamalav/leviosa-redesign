import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/app/shared/Icon'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { Reveal } from '@/components/app/shared/Reveal'
import { useLanguage } from '@/context/language/useLanguage'

/** Task-first cards. Each has an id so the footer, router card and chat can deep-link (#book, #my-pages). */
export function PatientTasks() {
  const { t } = useLanguage()
  const tasks = t.patients.tasks

  return (
    <section aria-labelledby="patient-tasks-title" className="pb-12">
      <div className="container-page">
        <h2 id="patient-tasks-title" className="mb-6 text-2xl font-bold">
          {tasks.label}
        </h2>
        <ul className="grid gap-4 lg:grid-cols-3">
          {tasks.items.map((task, index) => (
            <Reveal as="li" key={task.id} delay={index * 0.08}>
              <Card id={task.id} className="flex h-full flex-col">
                <span className="mb-4 grid size-12 place-items-center rounded-md bg-primary-soft text-primary">
                  <Icon name={task.icon} className="size-6" />
                </span>
                <h3 className="mb-2 text-xl font-semibold">{task.title}</h3>
                <p className="text-ink-muted">{task.description}</p>
                {task.steps && (
                  <ol className="mt-4 grid list-inside list-decimal gap-1 text-[0.9375rem] marker:font-semibold marker:text-primary">
                    {task.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                )}
                {task.placeholder && (
                  <p className="mt-3">
                    <Placeholder>{task.placeholder}</Placeholder>
                  </p>
                )}
                {task.href && task.cta && (
                  <div className="mt-auto pt-6">
                    <a href={task.href} className={buttonVariants({ fullWidth: true })}>
                      {task.cta}
                      <ArrowRight aria-hidden="true" />
                    </a>
                  </div>
                )}
              </Card>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
