import {is, getBusinessObject} from 'bpmn-js/lib/util/ModelUtil';

export function isStartEvent(element) {
  let eventDefinitions = getEventDefinition(element);
  return is(element, 'bpmn:StartEvent') && !eventDefinitions;
}

export function isMessageStartEvent(element) {
  let eventDefinitions = getEventDefinition(element);
  return is(element, 'bpmn:StartEvent') && eventDefinitions && eventDefinitions.$type === 'bpmn:MessageEventDefinition';
}

export function isEndEvent(element) {
  return is(element, 'bpmn:EndEvent');
}

export function isUserTask(element) {
  return is(element, 'bpmn:UserTask');
}

export function getEventDefinition(element) {
  const businessObject = getBusinessObject(element),
    eventDefinitions = businessObject.eventDefinitions;

  return eventDefinitions && eventDefinitions[0];
}