import {is, getBusinessObject} from 'bpmn-js/lib/util/ModelUtil';

export function isStartEvent(element) {
  let eventDefinitions = getEventDefinition(element);
  return is(element, 'bpmn:StartEvent') && !eventDefinitions;
}

export function isMessageStartEvent(element) {
  let eventDefinitions = getEventDefinition(element);
  return is(element, 'bpmn:StartEvent') && eventDefinitions && eventDefinitions.$type === 'bpmn:MessageEventDefinition';
}

export function isSequenceFlowLabel(element) {
  return is(element, 'bpmn:SequenceFlow') && element.type === 'label';
}

export function getEventType(element, type) {
  return is(element, type);
}

export function isSubprocess(element) {
  let eventDefinitions = getEventDefinition(element);
  return is(element, 'bpmn:SubProcess') && !eventDefinitions;
}

export function getEventDefinition(element) {
  const businessObject = getBusinessObject(element),
    eventDefinitions = businessObject.eventDefinitions;

  return eventDefinitions && eventDefinitions[0];
}