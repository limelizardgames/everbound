"""The map frame. Every coordinate in the world data (places, coast, rivers, roads, terrain) is in map units:
the old Season 1 chart's percent grid, kept so nothing had to move when the chart grew to take in the
Sunscour Expanse and the Galeward Spires (2026-11-30). One map unit is 4 leagues.

The chart now shows map units -12 to 112 on both axes (16:9, north up). The site stores pins as percent of the
chart (locations.map_x / map_y); `to_chart` converts.
"""
X0, Y0, SPAN = -12.0, -12.0, 124.0
LEAGUES_PER_UNIT = 4


def to_chart(x, y):
    """Map units to percent of the chart (what the site's map_x / map_y hold)."""
    return round((x - X0) / SPAN * 100, 2), round((y - Y0) / SPAN * 100, 2)


def from_chart(px, py):
    """Percent of the chart back to map units."""
    return round(px / 100 * SPAN + X0, 2), round(py / 100 * SPAN + Y0, 2)


def on_chart(x, y):
    return X0 <= x <= X0 + SPAN and Y0 <= y <= Y0 + SPAN
