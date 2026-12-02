/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后台-用户管理配置
 */
if (yangAdminCheck()) {
  yangAdminLayout('用户管理');
  yangAdminCrud({
    title: '用户管理',
    api: {
      list: (p) => yangApiService.userList(p),
      add: (d) => yangApiService.userAdd(d),
      update: (id, d) => yangApiService.userUpdate(id, d),
      remove: (id) => yangApiService.userDelete(id),
    },
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'username', label: '用户名' },
      { key: 'nickname', label: '昵称' },
      { key: 'email', label: '邮箱' },
      { key: 'created_at', label: '注册时间', render: (r) => yangFormatDate(r.created_at) },
    ],
    fields: [
      { key: 'username', label: '用户名', type: 'text', required: true },
      { key: 'password', label: '密码', type: 'password' },
      { key: 'nickname', label: '昵称', type: 'text' },
      { key: 'email', label: '邮箱', type: 'text' },
    ],
  });
}
