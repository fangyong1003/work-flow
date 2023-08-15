export default {
  namespaced: true,
  state: {
    activeElement: undefined,
    activeElementId: undefined,
    modeler: undefined,
    moddle: undefined,
    modeling: undefined,
    canvas: undefined,
    elementRegistry: undefined
  },
  actions: {
    setModeler({state}, modeler) {
      state.modeler = modeler;
      if (modeler) {
        state.modeling = modeler.get('modeling');
        state.moddle = modeler.get('moddle');
        state.canvas = modeler.get('canvas');
        state.elementRegistry = modeler.get('elementRegistry');
      } else {
        state.modeling = state.moddle = state.canvas = state.elementRegistry = undefined;
      }
    },
    setElement({state}, element) {
      state.activeElement = element;
      state.activeElementId = element?.id;
    }
  }
};
