import { DemoForm } from '@/components/app/DemoPage/DemoForm'
import { DemoIntro } from '@/components/app/DemoPage/DemoIntro'
import { DemoRequestProvider } from '@/context/demo-request/DemoRequestProvider'
import { useLanguage } from '@/context/language/useLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function DemoRequestPage() {
  const { t } = useLanguage()
  useDocumentTitle(t.demo.meta.title)

  return (
    <DemoRequestProvider>
      <section className="bg-gradient-to-b from-surface-alt to-white py-12 sm:py-16">
        <div className="container-page grid items-start gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <DemoIntro />
          <DemoForm />
        </div>
      </section>
    </DemoRequestProvider>
  )
}
