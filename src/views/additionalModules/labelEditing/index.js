import RewriteLabelEditingProvider from './rewriteLabelEditingProvider';
import LabelEditingPreview from "bpmn-js/lib/features/label-editing/LabelEditingPreview";


export default {
  __init__: [
    'labelEditingProvider',
    'labelEditingPreview'
  ],
  labelEditingProvider: [ 'type', RewriteLabelEditingProvider ],
  labelEditingPreview: [ 'type', LabelEditingPreview ]
};