/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后台-仪表盘（ECharts 图表，数据由统计接口驱动）
 */
if (yangAdminCheck()) {
  yangAdminLayout('仪表盘');

  async function yangLoadDashboard() {
    try {
      const data = await yangApiService.statOverview();

      // 统计卡片
      document.getElementById('yang_dash_cards').innerHTML = `
        <div class="yang_dash_card"><div class="yang_dash_num">${data.songCount}</div><div class="yang_dash_label">歌曲总数</div></div>
        <div class="yang_dash_card"><div class="yang_dash_num">${data.playlistCount}</div><div class="yang_dash_label">歌单总数</div></div>
        <div class="yang_dash_card"><div class="yang_dash_num">${data.userCount}</div><div class="yang_dash_label">用户总数</div></div>
        <div class="yang_dash_card"><div class="yang_dash_num">${data.commentCount}</div><div class="yang_dash_label">评论总数</div></div>`;

      // 各分类歌单数量（饼图）
      const tagChart = echarts.init(document.getElementById('yang_chart_tag'));
      tagChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { orient: 'vertical', right: 10, top: 'center' },
        series: [
          {
            name: '歌单分类',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['40%', '50%'],
            itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
            label: { show: false },
            data: data.tagStat.map((t) => ({ name: t.name, value: t.value })),
          },
        ],
      });

      // 近 7 天新增歌曲（折线图）
      const trendChart = echarts.init(document.getElementById('yang_chart_trend'));
      trendChart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 40, right: 20, bottom: 30, top: 20 },
        xAxis: { type: 'category', data: data.trend.map((t) => t.date.slice(5)) },
        yAxis: { type: 'value', minInterval: 1 },
        series: [
          {
            name: '新增歌曲',
            type: 'line',
            smooth: true,
            data: data.trend.map((t) => t.count),
            areaStyle: { opacity: 0.15 },
            itemStyle: { color: '#c20c0c' },
            lineStyle: { color: '#c20c0c' },
          },
        ],
      });

      window.addEventListener('resize', () => {
        tagChart.resize();
        trendChart.resize();
      });
    } catch (e) {
      yangToast(e.message);
    }
  }

  yangLoadDashboard();
}
