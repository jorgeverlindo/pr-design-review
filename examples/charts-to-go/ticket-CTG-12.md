# CTG-12 · Bar charts: locale numbers, legend and Other grouping

> A sample ticket for the Charts to Go demo. Charts to Go is a real app
> ([chartstogo.io](https://chartstogo.io)); this ticket and its PR were written to
> show the pr-design-review skill at work.

**Type:** Story · **Component:** Builder · **Design:** Charts to Go 2.0 prototype (chartstogo.io)

## Context

People paste tables from Brazilian and European spreadsheets, where `1.234,5` means
one thousand two hundred thirty-four and a half. Bar and column charts also need to
follow the dataviz rules from the 2.0 redesign.

## Acceptance criteria

1. **Locale numbers.** Given a user pastes a cell like `1.234,5` or `R$ 2.500,00`, then the
   value is read with the comma as the decimal separator (1234.5 and 2500).
2. **Bar marks.** Bars and columns are 24px wide at most, rounded on the data end only, with a
   square baseline.
3. **Legend.** The legend shows only when the chart has two or more series. A single series
   is named by the title.
4. **Tooltip.** On a stacked chart, hovering a category shows each series and a **Total**
   row with the sum of every stacked segment, Other included.
5. **Other.** When a chart has more than 8 series, the smallest by total are grouped into
   one "Other" series, in the neutral Other color.

## Out of scope

- Pie and donut slice grouping (it has its own "max slices" setting).
- Export formats.
