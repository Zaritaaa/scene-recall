import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/layouts/app-shell'
import { DesignSystemPage } from '@/pages/design'
import { HomePage } from '@/pages/home'
import { ScenarioLearningPage } from '@/pages/learning'
import { MyLearningPage } from '@/pages/my-learning'
import { MyWordsPage } from '@/pages/my-words'
import { NotFoundPage } from '@/pages/not-found'
import { OnboardingPage } from '@/pages/onboarding'
import { ScenarioMapPage } from '@/pages/scenarios'
import { ScenarioDetailPage } from '@/pages/scenarios/detail'
import { SimulationPage } from '@/pages/simulation'
import { VocabularyReviewPage } from '@/pages/vocabulary/review'
import { VocabularyStudyPage } from '@/pages/vocabulary/study'
import { WordbooksPage } from '@/pages/vocabulary/wordbooks'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AppShell />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'onboarding', element: <OnboardingPage /> },
        { path: 'vocabulary/wordbooks', element: <WordbooksPage /> },
        { path: 'vocabulary/study', element: <VocabularyStudyPage /> },
        { path: 'vocabulary/review', element: <VocabularyReviewPage /> },
        { path: 'my-words', element: <MyWordsPage /> },
        { path: 'scenarios', element: <ScenarioMapPage /> },
        { path: 'scenarios/:sceneId', element: <ScenarioDetailPage /> },
        { path: 'scenarios/:sceneId/units/:unitId', element: <ScenarioLearningPage /> },
        { path: 'simulation/:sceneId/:unitId', element: <SimulationPage /> },
        { path: 'my-learning', element: <MyLearningPage /> },
        ...(import.meta.env.DEV ? [{ path: 'design', element: <DesignSystemPage /> }] : []),
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename },
)
