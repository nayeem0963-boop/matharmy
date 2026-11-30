import { useAddSubtractModule } from './add-subtract/useAddSubtractModule'
import { useAnglesModule } from './angles/useAnglesModule'
import { useAreaPerimeterModule } from './area-perimeter/useAreaPerimeterModule'
import { useCoordinatePlaneModule } from './coordinate-plane/useCoordinatePlaneModule'
import { useDataGraphsModule } from './data-graphs/useDataGraphsModule'
import { useDecimalsModule } from './decimals/useDecimalsModule'
import { useDivisionModule } from './division/useDivisionModule'
import { useFractionsModule } from './fractions/useFractionsModule'
import { useGeometryModule } from './geometry/useGeometryModule'
import { useMultiplicationModule } from './multiplication/useMultiplicationModule'
import { usePatternsModule } from './patterns/usePatternsModule'
import { useIntegersModule } from './integers/useIntegersModule'
import { useProbabilityModule } from './probability/useProbabilityModule'
import { useWordProblemsModule } from './wordProblems/useWordProblemsModule'
import { useMeasuresModule } from './measures/useMeasuresModule'
import { useExpressionModule } from './expressions/useExpressionModule'
import { useMeasurementModule } from './measurement/useMeasurementModule'
import { useBalanceModule } from './balance/useBalanceModule'
import { useSymmetryModule } from './symmetry/useSymmetryModule'
import { useNumberSenseModule } from './number-sense/useNumberSenseModule'
import type { ModuleRuntimes, ProgressApi } from './types'

/**
 * Runs every module's hook, in a fixed order, so each keeps its state while the
 * learner switches tabs. Adding a module: write its `useXModule` hook, add its
 * id to `MathModuleId` / `mathModules`, and add one line here.
 */
export function useModuleRuntimes(progress: ProgressApi): ModuleRuntimes {
  const fractions = useFractionsModule(progress)
  const geometry = useGeometryModule(progress)
  const numberSense = useNumberSenseModule(progress)
  const addSubtract = useAddSubtractModule(progress)
  const multiplication = useMultiplicationModule(progress)
  const division = useDivisionModule(progress)
  const patterns = usePatternsModule(progress)
  const areaPerimeter = useAreaPerimeterModule(progress)
  const decimals = useDecimalsModule(progress)
  const dataGraphs = useDataGraphsModule(progress)
  const angles = useAnglesModule(progress)
  const coordinatePlane = useCoordinatePlaneModule(progress)
  const integers = useIntegersModule(progress)
  const probability = useProbabilityModule(progress)
  const symmetry = useSymmetryModule(progress)
  const balance = useBalanceModule(progress)
  const measurement = useMeasurementModule(progress)
  const expressions = useExpressionModule(progress)
  const measures = useMeasuresModule(progress)
  const wordProblems = useWordProblemsModule(progress)
  return { fractions, geometry, 'number-sense': numberSense, 'add-subtract': addSubtract, multiplication, division, patterns, 'area-perimeter': areaPerimeter, decimals, 'data-graphs': dataGraphs, angles, 'coordinate-plane': coordinatePlane, integers, probability, symmetry, balance, measurement, expressions, measures, 'word-problems': wordProblems }
}
