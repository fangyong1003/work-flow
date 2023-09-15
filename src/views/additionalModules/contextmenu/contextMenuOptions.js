import {is} from 'bpmn-js/lib/util/ModelUtil';
import {isAppendAction} from "@/views/additionalModules/utils";
import {isMessageStartEvent, isStartEvent} from "@/utils/bpmnUtil";

export default function ContextMenuOptions(element) {
  let START_EVENT = {
    label: 'Start Event',
    actionName: 'replace-with-none-start',
    className: 'bpmn-icon-start-event-none',
    target: {
      type: 'bpmn:StartEvent'
    }
  };

  let END_EVENT = {
    label: 'EndEvent',
    actionName: 'replace-with-none-end',
    className: 'bpmn-icon-end-event-none',
    target: {
      type: 'bpmn:EndEvent'
    }
  };

  let MESSAGE_EVENT = {
    label: 'Message Start Event',
    actionName: 'replace-with-message-start',
    className: 'bpmn-icon-start-event-message',
    target: {
      type: 'bpmn:StartEvent',
      eventDefinitionType: 'bpmn:MessageEventDefinition'
    }
  };

  let GATEWAY_EVENT = [
    {
      label: 'ExclusiveGateway',
      actionName: 'replace-with-exclusive-gateway',
      className: 'bpmn-icon-gateway-xor',
      target: {
        type: 'bpmn:ExclusiveGateway'
      }
    },
    {
      label: 'ParallelGateway',
      actionName: 'replace-with-parallel-gateway',
      className: 'bpmn-icon-gateway-parallel',
      target: {
        type: 'bpmn:ParallelGateway'
      }
    },
    {
      label: 'InclusiveGateway',
      actionName: 'replace-with-inclusive-gateway',
      className: 'bpmn-icon-gateway-or',
      target: {
        type: 'bpmn:InclusiveGateway'
      }
    }
  ];

  const getCurrentReplaceOptions = (element) => {
    const businessObject = element.businessObject;

    if (isStartEvent(businessObject) && !is(businessObject.$parent, 'bpmn:SubProcess')) {
      return [MESSAGE_EVENT, END_EVENT];
    }

    if (is(businessObject, 'bpmn:EndEvent') && !is(businessObject.$parent, 'bpmn:SubProcess')) {
      return [START_EVENT, MESSAGE_EVENT];
    }

    if (isMessageStartEvent(businessObject) && !is(businessObject.$parent, 'bpmn:SubProcess')) {
      return [START_EVENT, END_EVENT];
    }

    if (is(businessObject, 'bpmn:ExclusiveGateway') || is(businessObject, 'bpmn:ParallelGateway') || is(businessObject, 'bpmn:InclusiveGateway')) {
      return GATEWAY_EVENT;
    }

    return [];
  };
  const getAllReplaceOptions = () => {
    return [
      {
        label: 'Start Event',
        actionName: 'replace-with-none-start',
        className: 'bpmn-icon-start-event-none',
        target: {
          type: 'bpmn:StartEvent'
        }
      },
      {
        label: 'Message Start Event',
        actionName: 'replace-with-message-start',
        className: 'bpmn-icon-start-event-message',
        target: {
          type: 'bpmn:StartEvent',
          eventDefinitionType: 'bpmn:MessageEventDefinition'
        }
      },
      {
        label: 'EndEvent',
        actionName: 'replace-with-none-end',
        className: 'bpmn-icon-end-event-none',
        target: {
          type: 'bpmn:EndEvent'
        }
      },
      {
        label: 'User Task',
        actionName: 'replace-with-user-task',
        className: 'bpmn-icon-user',
        target: {
          type: 'bpmn:UserTask'
        }
      },
      {
        label: 'ExclusiveGateway',
        actionName: 'replace-with-exclusive-gateway',
        className: 'bpmn-icon-gateway-xor',
        target: {
          type: 'bpmn:ExclusiveGateway'
        }
      },
      {
        label: 'ParallelGateway',
        actionName: 'replace-with-parallel-gateway',
        className: 'bpmn-icon-gateway-parallel',
        target: {
          type: 'bpmn:ParallelGateway'
        }
      },
      {
        label: 'InclusiveGateway',
        actionName: 'replace-with-inclusive-gateway',
        className: 'bpmn-icon-gateway-or',
        target: {
          type: 'bpmn:InclusiveGateway'
        }
      }
    ];
  };

  return !isAppendAction(element) ? [] : getAllReplaceOptions();
}