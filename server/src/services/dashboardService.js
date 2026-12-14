import Incident, {
  SEVERITIES,
  STATUSES,
  CATEGORIES,
} from "../models/Incident.js";

export const getDashboardStats = async () => {
  const [result] = await Incident.aggregate([
    {
      $facet: {
        overview: [
          {
            $group: {
              _id: null,

              totalIncidents: { $sum: 1 },

              activeIncidents: {
                $sum: {
                  $cond: [
                    { $ne: ["$status", "Resolved"] },
                    1,
                    0,
                  ],
                },
              },

              criticalActiveIncidents: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ["$severity", "Critical"] },
                        { $ne: ["$status", "Resolved"] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },

              resolvedIncidents: {
                $sum: {
                  $cond: [
                    { $eq: ["$status", "Resolved"] },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],

        bySeverity: [
          {
            $group: {
              _id: "$severity",
              count: { $sum: 1 },
            },
          },
        ],

        byStatus: [
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
            },
          },
        ],

        byCategory: [
          {
            $group: {
              _id: "$category",
              count: { $sum: 1 },
            },
          },
        ],

        resolutionTime: [
          {
            $match: {
              status: "Resolved",
              resolvedAt: { $ne: null },
            },
          },
          {
            $group: {
              _id: null,

              averageMinutes: {
                $avg: {
                  $divide: [
                    {
                      $subtract: [
                        "$resolvedAt",
                        "$createdAt",
                      ],
                    },
                    60000,
                  ],
                },
              },
            },
          },
        ],
      },
    },
  ]);

  const overview = result.overview[0] || {
    totalIncidents: 0,
    activeIncidents: 0,
    criticalActiveIncidents: 0,
    resolvedIncidents: 0,
  };

  const normalizeCounts = (values, rows) =>
    values.map((name) => ({
      name,
      count:
        rows.find((row) => row._id === name)?.count ||
        0,
    }));

  const average =
    result.resolutionTime[0]?.averageMinutes;

  return {
    totalIncidents: overview.totalIncidents,

    activeIncidents: overview.activeIncidents,

    criticalActiveIncidents:
      overview.criticalActiveIncidents,

    resolvedIncidents: overview.resolvedIncidents,

    meanResolutionTimeMinutes:
      average == null
        ? null
        : Math.round(average * 10) / 10,

    bySeverity: normalizeCounts(
      SEVERITIES,
      result.bySeverity
    ),

    byStatus: normalizeCounts(
      STATUSES,
      result.byStatus
    ),

    byCategory: normalizeCounts(
      CATEGORIES,
      result.byCategory
    ),
  };
};