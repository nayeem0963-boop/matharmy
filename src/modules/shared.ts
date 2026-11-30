import { lazy } from 'react'

// Everything that pulls in three / @react-three/* loads on demand, so the
// initial bundle is only React + the UI shell. Scenes are declared here, apart
// from the module hooks, so each stays its own lazy chunk.
export const MathCanvas = lazy(() => import('../components/canvas/MathCanvas'))
export const FractionBlocksScene = lazy(() => import('../components/scenes/FractionBlocksScene'))
export const GeometryExplorerScene = lazy(() => import('../components/scenes/GeometryExplorerScene'))
export const PlaceValueScene = lazy(() => import('../components/scenes/PlaceValueScene'))
export const ArrayScene = lazy(() => import('../components/scenes/ArrayScene'))
export const DivisionScene = lazy(() => import('../components/scenes/DivisionScene'))
export const PatternScene = lazy(() => import('../components/scenes/PatternScene'))
export const AreaScene = lazy(() => import('../components/scenes/AreaScene'))
export const DecimalScene = lazy(() => import('../components/scenes/DecimalScene'))
export const DataScene = lazy(() => import('../components/scenes/DataScene'))
export const AngleScene = lazy(() => import('../components/scenes/AngleScene'))
export const PlaneScene = lazy(() => import('../components/scenes/PlaneScene'))
export const NumberLineScene = lazy(() => import('../components/scenes/NumberLineScene'))
export const SpinnerScene = lazy(() => import('../components/scenes/SpinnerScene'))
export const SymmetryScene = lazy(() => import('../components/scenes/SymmetryScene'))
export const BalanceScene = lazy(() => import('../components/scenes/BalanceScene'))
export const MeasurementScene = lazy(() => import('../components/scenes/MeasurementScene'))
export const ExpressionScene = lazy(() => import('../components/scenes/ExpressionScene'))
export const MeasuresScene = lazy(() => import('../components/scenes/MeasuresScene'))
export const StoryScene = lazy(() => import('../components/scenes/StoryScene'))
