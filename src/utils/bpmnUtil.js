import {is, getBusinessObject, isAny} from 'bpmn-js/lib/util/ModelUtil';
import {hasEventDefinition} from "bpmn-js/lib/util/DiUtil";

export function isStartEvent(element) {
  let eventDefinitions = getEventDefinition(element);
  return is(element, 'bpmn:StartEvent') && !eventDefinitions;
}

export function isMessageStartEvent(element) {
  let isMessageEventDefinition = hasEventDefinition(element, 'bpmn:MessageEventDefinition');
  return is(element, 'bpmn:StartEvent') && isMessageEventDefinition;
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

/**
 * 判断前置节点是否为条件网关或相容网关
 * @param element
 * @returns {boolean}
 */
export function isExclusiveGateway(element) {
  let businessObject = getBusinessObject(element);
  if (businessObject.sourceRef) {
    let sourceRefType = businessObject.sourceRef.$type;
    return sourceRefType === 'bpmn:ExclusiveGateway' || sourceRefType === 'bpmn:InclusiveGateway'
  }
  return false
}

/**
 * 获取工作流节点
 * @param task   工作流任务对象
 * @param field  字段
 * @param node   task下节点对象
 * @returns {*}
 */
export function getWorkflowValue(task, field, node) {
  let value;
  if (node) {
    value = task[node] && task[node][field];
  } else {
    value = task[field];
  }
  return value;
}

// 根据元素获取 name 属性
export function getNameValue(element) {
  if (isAny(element, ['bpmn:Collaboration', 'bpmn:DataAssociation', 'bpmn:Association'])) {
    return undefined;
  }
  if (is(element, 'bpmn:TextAnnotation')) {
    return element.businessObject.text;
  }
  return element?.businessObject.name;
}

// 根据输入内容设置 name 属性
export function setNameValue(element, value, modeling) {
  if (isAny(element, ['bpmn:Collaboration', 'bpmn:DataAssociation', 'bpmn:Association'])) {
    return undefined;
  }
  if (is(element, 'bpmn:TextAnnotation')) {
    return modeling?.updateProperties(element, {text: value});
  }
  modeling?.updateProperties(element, {name: value});
}