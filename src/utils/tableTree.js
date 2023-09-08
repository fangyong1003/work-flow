class TableTree {
  constructor(config = {}) {
    this.tree = config.tree;
    this.maxColumnNum = config.maxColumnNum || 0;
    this.checkedData = config.checkedData || [];
    this.treeList = [];
    this.level = 0;
  }

  // 生成树状表格数据
  generate(extraColumn, extraColumnObj) {
    this.level = this.recursionNodeForLevel(this.tree || []);
    this.treeList = this.recursionTreeForList(this.tree || []);
    // 如果需要后面追加额外的列
    this.recursionTreeListForAppend(this.treeList, extraColumn ? extraColumnObj.list : []);
    this.uniqTreeList = this.recursionTreeListForUniq(this.treeList);
    return this.uniqTreeList;
  }

  // 获取某个节点下的菜单层级
  recursionNodeForLevel(node) {
    let typeMap = new Map();
    node.forEach(item => {
      const rev = child => {
        if ((Array.isArray(child.tmenuSubordinateList) && child.tmenuSubordinateList.length === 0) || !child.tmenuSubordinateList) {
          !typeMap.has(child.type) && typeMap.set(child.type, child.type);
        } else {
          !typeMap.has(child.type) && typeMap.set(child.type, child.type);
          child.tmenuSubordinateList.forEach(e => {
            rev(e);
          });
        }
      };
      rev(item);
    });
    return typeMap.size;
  }

  // 映射树结构为list
  recursionTreeForList(tree, stack = [], path = []) {
    tree.forEach(item => {
      Object.assign(item, {rowSpan: this.recursionNodeForLeafNum(item), colSpan: item.colSpan || 1});
      stack.push(item);
      if ((Array.isArray(item.tmenuSubordinateList) && item.tmenuSubordinateList.length === 0) || !item.tmenuSubordinateList) {
        path.push([...stack]);
      } else {
        if (item.tmenuSubordinateList[0].type === '4') {
          let temp = [...stack];
          temp.push({
            permsNo: 'btn:' + item.permsNo,
            colSpan: 1,
            rowSpan: 1,
            isBtnAuth: true,
            btnList: item.tmenuSubordinateList
          });
          if (temp.length < this.level) {
            let waitLength = this.level - temp.length;
            for (let i = 0; i < waitLength; i++) {
              temp.splice(temp.length - 1, 0, {
                permsNo: 'blank' + i + ':' + item.permsNo,
                colSpan: 1,
                rowSpan: 1
              });
            }
          }
          path.push(temp);
        } else {
          this.recursionTreeForList(item.tmenuSubordinateList, stack, path);
        }
      }
      stack.pop(item);
    });
    return path;
  }

  // 获取某个节点下所有的叶子节点个数
  recursionNodeForLeafNum(node) {
    let num = 0;
    const rev = child => {
      // 此处展开折叠时只能以子节点数判断是否为叶子节点
      if ((Array.isArray(child.tmenuSubordinateList) && child.tmenuSubordinateList.length === 0) || !child.tmenuSubordinateList) {
        num++;
      } else {
        if (child.tmenuSubordinateList[0].type === '4') {
          num++;
        } else {
          child.tmenuSubordinateList.forEach(e => {
            rev(e);
          });
        }
      }
    };
    rev(node);
    return num;
  }

  // tree数据生成table数据后过滤重复的节点
  recursionTreeListForUniq(list) {
    const map = new Map();
    const arr = [];
    list.forEach(tr => {
      const trLlist = tr.filter(td => {
        return !map.has(td.permsNo) && map.set(td.permsNo, 1);
      });
      arr.push(trLlist);
    });
    return arr;
  }

  // tree数据生成的table数据补全一个td并在后面追加额外的td
  recursionTreeListForAppend(tableList, extraList) {
    tableList.map((tr, trIndex) => {
      let currentLength = tableList[trIndex].reduce((acc, cur) => {
        return acc + cur.colSpan;
      }, 0);
      this.maxColumnNum = Math.max(this.maxColumnNum, currentLength, this.level);
      let waitLength = this.maxColumnNum - currentLength;
      if (waitLength > 0) {
        let lastNode = tr[tr.length - 1];
        tr.push({
          permsNo: 'extra:' + lastNode.permsNo,
          colSpan: waitLength,
          rowSpan: 1
        });
      }
      if (extraList[trIndex]) {
        let handleExtraList = [];
        extraList[trIndex].forEach((extra, extraIndex) => {
          const obj = {
            permsNo: `extra-${trIndex}-${extraIndex}-${(new Date()).getTime()}`,
            colSpan: 1,
            rowSpan: 1
          };
          Object.assign(obj, extra);
          handleExtraList.push(obj);
        });
        tr.push(...handleExtraList);
      }
      return tr;
    });
  }
}

export default TableTree;

// 判空
export function isEmpty(val) {
  return val === undefined || val === null || val === '';
}

/**
 * 递归设置树结构的某个节点选中
 * @param {Array} trees
 * @param {Object | String} node
 * @param {Boolean} status
 * @param {Object} fieldNames
 * @return {null}
 */
export function setNodeStatus(trees, node, status, fieldNames = {
  key: 'permsNo',
  label: 'name',
  children: 'tmenuSubordinateList',
  parentKey: 'parentPermsNo',
  level: 'type'
}) {
  trees.map(tree => {
    let key = node;
    if (typeof node === "object") {
      key = node[fieldNames.key];
    }
    if (key === tree[fieldNames.key]) {
      tree.isChecked = status;
    } else {
      if (Array.isArray(tree[fieldNames.children]) && tree[fieldNames.children].length > 0) {
        setNodeStatus(tree[fieldNames.children], node, status, fieldNames);
      }
    }
    return tree;
  });
}

/**
 * 递归获取树结构所有父级节点
 * @param {Array}  trees
 * @param {String}  nodeId
 * @param {Object}  fieldNames
 * @returns {Array}
 */
export function getAllParentNodeList(trees, nodeId, fieldNames = {
  key: 'permsNo',
  label: 'name',
  children: 'tmenuSubordinateList',
  parentKey: 'parentPermsNo',
  level: 'type'
}) {
  let arrRes = [];
  if (trees && trees.length === 0) {
    if (nodeId) {
      arrRes.unshift(nodeId);
    }
    return arrRes;
  }
  const rev = (data, id) => {
    for (let i = 0, length = data.length; i < length; i++) {
      const node = data[i];
      if (node[fieldNames.key] === id) {
        arrRes.unshift(id);
        if (isEmpty(node[fieldNames.parentKey])) {
          break;
        } else {
          rev(trees, node[fieldNames.parentKey]);
          break;
        }
      } else {
        if (Array.isArray(node[fieldNames.children]) && node[fieldNames.children].length > 0) {
          rev(node[fieldNames.children], id);
        }
      }
    }
    return arrRes;
  };
  arrRes = rev(trees, nodeId);
  return arrRes;
}

/**
 * 递归设置树结构的节点选中
 * @param {Array} trees
 * @param {Array} checkedNodeList
 * @param {Boolean} status
 * @param {Object} fieldNames
 * @return {null}
 */
export function setParentCheckYes(trees, checkedNodeList, status, fieldNames = {
  key: 'permsNo',
  label: 'name',
  children: 'tmenuSubordinateList',
  parentKey: 'parentPermsNo',
  level: 'type'
}) {
  trees.map(tree => {
    if (checkedNodeList.includes(tree[fieldNames.key])) {
      tree.isChecked = status;
    }
    if (Array.isArray(tree[fieldNames.children]) && tree[fieldNames.children].length > 0) {
      setParentCheckYes(tree[fieldNames.children], checkedNodeList, status, fieldNames);
    }
    return tree;
  });
}

/**
 * 递归设置树结构的节点取消选中
 * @param {Array} trees
 * @param {Object} node
 * @param {Boolean} status
 * @param {Object} fieldNames
 * @return {null}
 */
export function setChildrenCheck(trees, node, status, fieldNames = {
  key: 'permsNo',
  label: 'name',
  children: 'tmenuSubordinateList',
  parentKey: 'parentPermsNo',
  level: 'type'
}) {
  trees.map(tree => {
    if (node[fieldNames.key] === tree[fieldNames.key]) {
      const rev = (data) => {
        data.map(e => {
          e.isChecked = status;
          if (e && e[fieldNames.children].length > 0) {
            rev(e[fieldNames.children]);
          }
          return e;
        });
      };
      rev(tree[fieldNames.children]);
    } else {
      if (tree && tree[fieldNames.children].length > 0) {
        setChildrenCheck(tree[fieldNames.children], node, status, fieldNames);
      }
    }
    return tree;
  });
}

/**
 * 递归获取树中当前id的node
 * @param {Array} trees
 * @param {String} nodeId
 * @param {Object} fieldNames
 * @return {null}
 */
export function recursionTreeForNode(trees, nodeId, fieldNames = {
  key: 'permsNo',
  label: 'name',
  children: 'tmenuSubordinateList',
  parentKey: 'parentPermsNo',
  level: 'type'
}) {
  let node = {};
  const rev = data => {
    data.forEach(e => {
      if (e[fieldNames.key] === nodeId) {
        node = e;
      }
      if (Array.isArray(e[fieldNames.children]) && e[fieldNames.children].length > 0) {
        rev(e[fieldNames.children]);
      }
    });
  };
  rev(trees);
  return node;
}

/**
 * 递归取消节点的父节点是否应该取消
 * @param {Array} trees
 * @param {Object} node
 * @param {Object} fieldNames
 * @return {null}
 */
export function parentShouldUnCheck(trees, node, fieldNames = {
  key: 'permsNo',
  label: 'name',
  children: 'tmenuSubordinateList',
  parentKey: 'parentPermsNo',
  level: 'type'
}) {
  const parentNode = recursionTreeForNode(trees, node[fieldNames.parentKey]);
  if (!parentNode[fieldNames.children]) return;
  const isShouldCheck = parentNode[fieldNames.children].some(e => {
    return e.isChecked;
  });
  // 如果子级全部未勾选，父级也取消勾选
  if (!isShouldCheck) {
    parentNode.isChecked = false;
  }
  if (parentNode[fieldNames.level] !== '1') {
    parentShouldUnCheck(trees, parentNode, fieldNames);
  }
}

/**
 * 递归获取树结构所有选中的节点
 * @param {Array} trees
 * @param {Object} fieldNames
 * @return {Object}
 */
export function getAllCheckedNodeList(trees, fieldNames = {
  key: 'permsNo',
  label: 'name',
  children: 'tmenuSubordinateList',
  parentKey: 'parentPermsNo',
  level: 'type'
}) {
  const checkedList = [], checkedKeyList = [];
  const rev = data => {
    data.forEach(item => {
      if (item.isChecked) {
        checkedList.push(item);
        checkedKeyList.push(item[fieldNames.key]);
      }
      if (Array.isArray(item[fieldNames.children])) {
        rev(item[fieldNames.children]);
      }
    });
  };
  rev(trees);
  return {checkedList, checkedKeyList};
}
