import ContextPadProvider from 'bpmn-js/lib/features/context-pad/ContextPadProvider';
import {assign, isArray} from 'min-dash';
import {isEventSubProcess} from "bpmn-js/lib/util/DiUtil";
import {is} from "bpmn-js/lib/util/ModelUtil";
import {appendAction, isEventType} from '@/views/additionalModules/utils';

class RewriteContextPadProvider extends ContextPadProvider {
  constructor(config, injector, eventBus, contextPad, modeling, elementFactory, connect, create, popupMenu, canvas, rules, translate) {
    super(config, injector, eventBus, contextPad, modeling, elementFactory, connect, create, popupMenu, canvas, rules, translate);

    this._modeling = modeling;
    this._elementFactory = elementFactory;
    this._connect = connect;
    this._create = create;
    this._rules = rules;
  }

  getContextPadEntries(element) {
    const actions = {},
      modeling = this._modeling,

      elementFactory = this._elementFactory,
      connect = this._connect,
      create = this._create,
      rules = this._rules,
      autoPlace = this._autoPlace,
      translate = this._translate;

    if (element.type === 'label') {
      return actions;
    }

    let businessObject = element.businessObject;

    function removeElement(e, element) {
      modeling.removeElements([element]);
    }

    function startConnect(event, element) {
      connect.start(event, element);
    }

    if (is(businessObject, 'bpmn:FlowNode')) {

      if (!is(businessObject, 'bpmn:EndEvent') &&
        !businessObject.isForCompensation &&
        !isEventType(businessObject, 'bpmn:IntermediateThrowEvent', 'bpmn:LinkEventDefinition') &&
        !isEventSubProcess(businessObject)) {

        assign(actions, {
          'append.user-task': appendAction(
            {
              elementFactory,
              create,
              autoPlace,
              translate
            },
            'bpmn:UserTask',
            'model',
            'bpmn-icon-user-task customer-icon-context-pad',
            translate('Append UserTask')
          ),
          'append.exclusive-gateway': appendAction(
            {
              elementFactory,
              create,
              autoPlace,
              translate
            },
            'bpmn:ExclusiveGateway',
            'model',
            'bpmn-icon-gateway-xor customer-icon-context-pad',
            translate('Append ExclusiveGateway')
          ),
          'append.parallel-gateway': appendAction(
            {
              elementFactory,
              create,
              autoPlace,
              translate
            },
            'bpmn:ParallelGateway',
            'model',
            'bpmn-icon-gateway-parallel customer-icon-context-pad',
            translate('Append ParallelGateway')
          ),
          'append.inclusive-gateway': appendAction(
            {
              elementFactory,
              create,
              autoPlace,
              translate
            },
            'bpmn:InclusiveGateway',
            'model',
            'bpmn-icon-gateway-or customer-icon-context-pad',
            translate('Append InclusiveGateway')
          ),
          'append.end-event': appendAction(
            {
              elementFactory,
              create,
              autoPlace,
              translate
            },
            'bpmn:EndEvent',
            'model',
            'bpmn-icon-end-event-none customer-icon-context-pad',
            translate('Append EndEvent')
          ),
          'connect': {
            group: 'model',
            className: 'bpmn-icon-connection-multi customer-icon-context-pad',
            title: translate('Connect using ' + (businessObject.isForCompensation ? '' : 'Sequence/MessageFlow or ') + 'Association'),
            action: {
              click: startConnect,
              dragstart: startConnect
            }
          }
        });
      }
    }

    // delete element entry, only show if allowed by rules
    let deleteAllowed = rules.allowed('elements.delete', {elements: [element]});

    if (isArray(deleteAllowed)) {
      // was the element returned as a deletion candidate?
      deleteAllowed = deleteAllowed[0] === element;
    }

    if (deleteAllowed) {
      assign(actions, {
        'delete': {
          group: 'model',
          className: 'bpmn-icon-trash customer-icon-context-pad',
          title: translate('Remove'),
          action: {
            click: removeElement
          }
        }
      });
    }

    return actions;
  }
}

RewriteContextPadProvider.$inject = [
  'config.contextPad',
  'injector',
  'eventBus',
  'contextPad',
  'modeling',
  'elementFactory',
  'connect',
  'create',
  'popupMenu',
  'canvas',
  'rules',
  'translate'
];

export default RewriteContextPadProvider;