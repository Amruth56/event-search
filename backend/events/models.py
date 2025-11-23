from django.db import models

class Event(models.Model):
    """
    Event model to store parsed event data from log files
    """
    PROTOCOL_CHOICES = [
        (0, '0'), (1, '1'), (2, '2'), (3, '3'), (4, '4'),
        (5, '5'), (6, '6'), (8, '8'), (17, '17'),
    ]
    
    ACTION_CHOICES = [
        ('ACCEPT', 'ACCEPT'),
        ('REJECT', 'REJECT'),
    ]
    
    STATUS_CHOICES = [
        ('OK', 'OK'),
        ('FAIL', 'FAIL'),
    ]
    
    serialno = models.IntegerField(db_index=True)
    version = models.IntegerField()
    account_id = models.CharField(max_length=20, db_index=True)
    instance_id = models.CharField(max_length=50)
    srcaddr = models.CharField(max_length=15, db_index=True)  # IP address
    dstaddr = models.CharField(max_length=15, db_index=True)  # IP address
    srcport = models.IntegerField()
    dstport = models.IntegerField()
    protocol = models.IntegerField(choices=PROTOCOL_CHOICES)
    packets = models.IntegerField()
    bytes = models.BigIntegerField()
    starttime = models.BigIntegerField(db_index=True)  # epoch timestamp
    endtime = models.BigIntegerField(db_index=True)    # epoch timestamp
    action = models.CharField(max_length=10, choices=ACTION_CHOICES, db_index=True)
    log_status = models.CharField(max_length=10, choices=STATUS_CHOICES)
    source_file = models.CharField(max_length=255, db_index=True)  # Track which file it came from
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['starttime', 'endtime']),
            models.Index(fields=['srcaddr', 'dstaddr']),
            models.Index(fields=['account_id']),
        ]
        ordering = ['-starttime']
    
    def __str__(self):
        return f"{self.srcaddr} -> {self.dstaddr} | {self.action}"
